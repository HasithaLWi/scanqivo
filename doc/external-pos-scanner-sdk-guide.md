# Scanqivo External POS Scanner — Third-Party Desktop Integration Guide (`v1`)

This guide explains how any desktop or server POS application (**Java, JavaScript/Node.js, Rust, or Python**) can expose a local LAN HTTP service that **Scanqivo Mobile (External POS Scanner)** connects to over shop Wi-Fi (`TCP 47830`).

Scanqivo's External POS Scanner is **completely decoupled** from Scanqivo's cloud stock database. Your desktop software acts as the local HTTP server (`http://<PC_LAN_IP>:47830`), and the Scanqivo mobile app acts as a paired wireless barcode/stocktake client.

---

## 1. Architecture & User Flow

```text
+-----------------------------------+        Shop Wi-Fi LAN (HTTP/1.1)        +-----------------------------------+
|  Scanqivo App (Phone Camera)      |  <-------------------------------------> |  Your Desktop / POS Software      |
|                                   |                                          |                                   |
|  1. Pair (QR or 6-digit code)     |  POST /api/v1/pair                       |  - Generates 6-digit code + QR    |
|  2. Health Ping (2s timeout)      |  GET  /api/v1/health                     |  - Verifies identity & business   |
|  3. Scan for Cart / Add Product   |  POST /api/v1/scans/live                 |  - Pushes barcode to active UI    |
|  4. Price & Stock Lookup          |  GET  /api/v1/products/lookup?barcode=.. |  - Returns price & live stock     |
|  5. Offline Stocktake Sync        |  POST /api/v1/stocktake                  |  - Reconciles stock atomically    |
+-----------------------------------+                                          +-----------------------------------+
```

### How Your Desktop App Uses Incoming Scans
1. Start an HTTP server bound to `0.0.0.0:47830` (allow it through Windows/macOS Private Network Firewall).
2. Add a **Mobile Scanner** panel in your desktop Settings to:
   - Generate a **6-digit one-time pairing code** (valid for 180 seconds) and render its JSON as a **QR code**.
   - List paired devices and allow **Revoke** (deleting/marking the token revoked so Scanqivo gets `401`).
3. Poll or subscribe to your server's **live scan queue** inside your desktop UI:
   - When the **Add / Edit Product** dialog is open -> fill its barcode field with the scanned code.
   - When the **POS Register / Cart** screen is open -> look up the barcode and add/increment the item in the cart.

---

## 2. Exact Protocol Contract (Required by Scanqivo)

> **Important:** Scanqivo validates exact JSON field names, data scales, and HTTP status codes in [posCompanionClient.ts](../src/services/posCompanionClient.ts). Follow these rules strictly.

### Common Rules
- **Base URL:** `http://<LAN_IP>:47830` (default port `47830`, any port works if included in the QR `urls` array or manual URL input).
- **Content-Type:** `application/json` on all requests and responses.
- **CORS Headers:** Include `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Methods: GET, POST, OPTIONS`, and `Access-Control-Allow-Headers: Authorization, Content-Type`.
- **Error Body Format:** Return `{ "error": "Readable error message" }`.
- **Auth Header:** All endpoints **except** `/health` and `/pair` require:
  ```http
  Authorization: Bearer <device_token>
  ```
- **`401 Unauthorized` Behavior:** Returning HTTP `401` on any endpoint except `/pair` tells Scanqivo the scanner was **revoked**. Scanqivo clears saved credentials on the phone and redirects to the Pair screen. Never return `401` for normal business errors (e.g. product not found).

---

### 2.1 Health Check (`GET /api/v1/health`) — *Unauthenticated*

Scanqivo calls this with a **2000ms timeout** when pairing (trying each URL in `urls` until one succeeds) and when checking Wi-Fi link status.

**Response `200 OK`:**
```json
{
  "ok": true,
  "service": "universal-pos-companion",
  "protocol": 1,
  "business_id": "store-001"
}
```
> **CRITICAL:** `"service"` **must** be `"universal-pos-companion"` and `"ok"` must be `true`. Otherwise Scanqivo rejects the server as incompatible.

---

### 2.2 Pairing QR Payload & Endpoint (`POST /api/v1/pair`) — *Unauthenticated*

#### Pairing QR JSON Schema (Rendered as a QR Code on Your Desktop)
```json
{
  "v": 1,
  "business_id": "store-001",
  "code": "482910",
  "urls": [
    "http://192.168.1.25:47830",
    "http://127.0.0.1:47830"
  ],
  "exp": 1796369999000
}
```
> **CRITICAL:**
> - `v` must be `1`.
> - `code` should be a 6-digit string (`"482910"`), matching Scanqivo's manual-entry field (`maxLength = 6`).
> - `urls` must contain at least one `http://<IP>:<port>` URL (`127.0.0.1` is useful when testing over USB with `adb reverse tcp:47830 tcp:47830`).
> - `exp` is **Unix epoch in MILLISECONDS** (set `0` to skip client-side expiry check, or `nowMs + 180_000`). Do **not** pass seconds—Scanqivo compares `Date.now() >= payload.exp`!

#### Exchange Request: `POST /api/v1/pair`
**Request JSON (sent by Scanqivo):**
```json
{
  "pairing_code": "482910",
  "device_name": "Counter Phone 1",
  "public_key_hex": "scanqivo-expo-v1"
}
```

**Response `200 OK`:**
```json
{
  "device_id": "dev-8f12a9",
  "device_token": "9e4a1f...64-hex-characters...",
  "business_id": "store-001"
}
```

**Error Responses:**
- `401`: `{ "error": "Invalid or expired pairing code." }`
- `400`: `{ "error": "Device name is required." }`

> **Security Tip:** Make `pairing_code` single-use and short-lived (180s). Store only `SHA-256(device_token)` in your database—never plaintext tokens.

---

### 2.3 Product Price & Stock Lookup (`GET /api/v1/products/lookup?barcode=...`) — *Authenticated*

Scanqivo calls this (5000ms timeout) on the **Price & Stock Lookup** screen and before uploading **+ Add to POS Stock** stocktake batches. Note Scanqivo URL-encodes the `barcode` query parameter.

**Response `200 OK`:**
```json
{
  "product_variant_id": "var-1001",
  "product_name": "Ceylon Tea 500g",
  "variant_name": "Box",
  "base_unit": "pcs",
  "selling_price_minor": 75000,
  "stock_quantity_scaled": 9000
}
```

> **Scaling Rules (CRITICAL):**
> - `selling_price_minor` = `round(price * 100)` (e.g. `750.00` -> `75000`).
> - `stock_quantity_scaled` = `round(qty * 1000)` (e.g. `9` -> `9000`, `1.25 kg` -> `1250`).

**Error Responses:**
- `404 Not Found` when barcode does not exist: `{ "error": "Barcode not found" }`
  *(Scanqivo shows a **Send to Desktop (Add Product)** button when it receives `404` on Lookup!)*
- `401 Unauthorized` when token is missing or revoked.

---

### 2.4 Live Scan Queue (`POST /api/v1/scans/live`) — *Authenticated*

Scanqivo calls this (4000ms timeout, 1500ms per-barcode duplicate guard on camera) in **Scan for POS Cart**, **Scan to Add Product**, and **Send to Desktop** actions.

**Request JSON:**
```json
{
  "barcode": "4791234567890"
}
```

**Response `200 OK`:**
```json
{
  "accepted": true
}
```

> **CRITICAL Rule for Adding New Products:**
> Do **NOT** require the barcode to already exist in your product database on `/api/v1/scans/live`. Always validate the Bearer token, push `{ device_id, device_name, barcode, scanned_at_ms }` into your in-memory scan queue, and return `200 {"accepted": true}`. Your desktop UI then routes the barcode to either the **POS Cart** or the **Add Product** form.

*(You also need an internal way for your desktop UI to read that queue—for example an IPC call, EventBus listener, WebSocket push, or localhost-only poll such as `GET /internal/scans/poll`.)*

---

### 2.5 Offline Stocktake Reconciliation (`POST /api/v1/stocktake`) — *Authenticated*

Scanqivo queues warehouse counts offline in two user-selectable modes:
1. **+ Add to POS Stock (default):** Before upload, Scanqivo queries `GET /api/v1/products/lookup` for each item, adds `currentPosStock + countedQty`, and uploads the **new combined total**.
2. **Replace POS Stock:** Scanqivo uploads the user's counted quantity directly as the **new total**.

In **both** modes, Scanqivo sends the final desired stock level (`counted_qty_scaled = round(total * 1000)`), chunked into batches of up to 300 items (`10000ms` timeout per request).

**Request JSON:**
```json
{
  "batch_id": "BATCH-2026-12-04-a1b2",
  "items": [
    { "barcode_or_variant_id": "4791234567890", "counted_qty_scaled": 12000 },
    { "barcode_or_variant_id": "9999999999999", "counted_qty_scaled": 5000 }
  ]
}
```

**Server Behavior:**
1. Check `batch_id` idempotency table; if already processed, return the stored result instead of adjusting stock twice.
2. Inside one database transaction:
   - For each item, look up by barcode (or `product_variant_id`).
   - If unknown -> push `barcode_or_variant_id` into `unmatched_codes` and continue (do **not** fail valid items).
   - If found -> **set** stock balance = `counted_qty_scaled` and log `delta = counted_qty_scaled - previous_qty_scaled` in stock movements/audit log.
3. Return `200 OK`:
```json
{
  "reconciled_items": 1,
  "unmatched_codes": ["9999999999999"]
}
```

---

## 3. Shared Server State Design (Any Language)

Before choosing your language implementation below, keep these 4 storage structures in mind:

| Component | Persistence | Purpose |
| :--- | :--- | :--- |
| **Pairing Ticket** | In-memory | Holds `{ code, expiresAtMs }` for 180s; cleared once paired |
| **Paired Devices** | SQLite / DB | Stores `{ deviceId, deviceName, tokenHashSha256, revoked }` |
| **Live Scan Queue** | Thread-safe in-memory queue | Buffers `{ deviceId, deviceName, barcode, scannedAtMs }` until desktop UI drains it |
| **Idempotency Log** | SQLite / DB | Tracks processed `batch_id` strings so retries return cached result |

---

## 4. Reference Implementations

Each implementation below works with **Scanqivo Mobile out of the box** on port `47830`. Replace the in-memory `catalog` / `stock` map with calls to your real database or POS service layer.

---

### 4.1 Java

#### Option A: Normal / Core Java (`com.sun.net.httpserver.HttpServer`, Java 11+)

Ideal for Swing, JavaFX, or standalone Java desktop POS apps. Uses standard JDK classes + Gson/Jackson (uses tiny JSON helpers here or plug in Jackson/Gson).

```java
package com.example.pos.companion;

import com.sun.net.httpserver.Headers;
import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class ScanqivoCompanionServer {

    private static final int PORT = 47830;
    private static final String BUSINESS_ID = "store-001";
    private static final long PAIRING_TTL_MS = 180_000L;

    public static class Product {
        public final String variantId;
        public final String name;
        public final String variantName;
        public final String baseUnit;
        public final long sellingPriceMinor; // price * 100
        public long stockQuantityScaled;     // qty * 1000

        public Product(String variantId, String name, String variantName, String baseUnit,
                       long sellingPriceMinor, long stockQuantityScaled) {
            this.variantId = variantId;
            this.name = name;
            this.variantName = variantName;
            this.baseUnit = baseUnit;
            this.sellingPriceMinor = sellingPriceMinor;
            this.stockQuantityScaled = stockQuantityScaled;
        }
    }

    public static class PairedDevice {
        public final String deviceId;
        public final String deviceName;
        public final String tokenHash;
        public volatile boolean revoked = false;

        public PairedDevice(String deviceId, String deviceName, String tokenHash) {
            this.deviceId = deviceId;
            this.deviceName = deviceName;
            this.tokenHash = tokenHash;
        }
    }

    public static class LiveScanEvent {
        public final String deviceId;
        public final String deviceName;
        public final String barcode;
        public final long scannedAtMs;

        public LiveScanEvent(String deviceId, String deviceName, String barcode, long scannedAtMs) {
            this.deviceId = deviceId;
            this.deviceName = deviceName;
            this.barcode = barcode;
            this.scannedAtMs = scannedAtMs;
        }
    }

    private final SecureRandom random = new SecureRandom();
    private final Map<String, Product> catalogByBarcode = new ConcurrentHashMap<>();
    private final Map<String, PairedDevice> devicesByTokenHash = new ConcurrentHashMap<>();
    private final ConcurrentLinkedQueue<LiveScanEvent> liveScanQueue = new ConcurrentLinkedQueue<>();
    private final Map<String, String> processedBatches = new ConcurrentHashMap<>();

    private volatile String activePairingCode = null;
    private volatile long activePairingExpMs = 0L;
    private HttpServer server;

    public ScanqivoCompanionServer() {
        // Sample catalog (replace with your SQLite/MySQL/Postgres DAO)
        catalogByBarcode.put("4791234567890",
            new Product("var-1", "Ceylon Tea 500g", "Pack", "pcs", 75000L, 10000L));
    }

    public synchronized String generatePairingQrJson(String lanIp) {
        int codeNum = 100000 + random.nextInt(900000);
        activePairingCode = String.valueOf(codeNum);
        activePairingExpMs = System.currentTimeMillis() + PAIRING_TTL_MS;
        return String.format(
            "{\"v\":1,\"business_id\":\"%s\",\"code\":\"%s\",\"urls\":[\"http://%s:%d\",\"http://127.0.0.1:%d\"],\"exp\":%d}",
            BUSINESS_ID, activePairingCode, lanIp, PORT, PORT, activePairingExpMs
        );
    }

    public void revokeDevice(String deviceId) {
        devicesByTokenHash.values().stream()
            .filter(d -> d.deviceId.equals(deviceId))
            .forEach(d -> d.revoked = true);
    }

    public List<LiveScanEvent> drainLiveScansForDesktopUi() {
        List<LiveScanEvent> out = new ArrayList<>();
        LiveScanEvent ev;
        while ((ev = liveScanQueue.poll()) != null) {
            out.add(ev);
        }
        return out;
    }

    public void start() throws IOException {
        server = HttpServer.create(new InetSocketAddress("0.0.0.0", PORT), 0);
        server.setExecutor(Executors.newFixedThreadPool(8));

        server.createContext("/api/v1/health", ex -> {
            if (handleCorsPreflight(ex)) return;
            sendJson(ex, 200, String.format(
                "{\"ok\":true,\"service\":\"universal-pos-companion\",\"protocol\":1,\"business_id\":\"%s\"}",
                BUSINESS_ID
            ));
        });

        server.createContext("/api/v1/pair", ex -> {
            if (handleCorsPreflight(ex)) return;
            if (!"POST".equalsIgnoreCase(ex.getRequestMethod())) {
                sendJson(ex, 405, "{\"error\":\"Method not allowed\"}");
                return;
            }
            String body = readBody(ex);
            String code = extractJsonString(body, "pairing_code");
            String deviceName = extractJsonString(body, "device_name");

            if (deviceName == null || deviceName.isBlank()) {
                sendJson(ex, 400, "{\"error\":\"Device name is required.\"}");
                return;
            }
            synchronized (this) {
                if (activePairingCode == null || !activePairingCode.equals(code)
                        || System.currentTimeMillis() >= activePairingExpMs) {
                    sendJson(ex, 401, "{\"error\":\"Invalid or expired pairing code.\"}");
                    return;
                }
                activePairingCode = null; // one-time use
            }

            String rawToken = randomHexToken(32);
            String deviceId = "dev-" + UUID.randomUUID().toString().substring(0, 8);
            String hash = sha256(rawToken);
            devicesByTokenHash.put(hash, new PairedDevice(deviceId, deviceName.trim(), hash));

            sendJson(ex, 200, String.format(
                "{\"device_id\":\"%s\",\"device_token\":\"%s\",\"business_id\":\"%s\"}",
                deviceId, rawToken, BUSINESS_ID
            ));
        });

        server.createContext("/api/v1/products/lookup", ex -> {
            if (handleCorsPreflight(ex)) return;
            PairedDevice dev = authenticate(ex);
            if (dev == null) { sendJson(ex, 401, "{\"error\":\"Unauthorized\"}"); return; }

            String barcode = parseQueryParam(ex.getRequestURI().getRawQuery(), "barcode");
            Product p = barcode == null ? null : catalogByBarcode.get(barcode.trim());
            if (p == null) {
                sendJson(ex, 404, "{\"error\":\"Barcode not found\"}");
                return;
            }
            sendJson(ex, 200, String.format(
                "{\"product_variant_id\":\"%s\",\"product_name\":\"%s\",\"variant_name\":\"%s\",\"base_unit\":\"%s\",\"selling_price_minor\":%d,\"stock_quantity_scaled\":%d}",
                esc(p.variantId), esc(p.name), esc(p.variantName), esc(p.baseUnit),
                p.sellingPriceMinor, p.stockQuantityScaled
            ));
        });

        server.createContext("/api/v1/scans/live", ex -> {
            if (handleCorsPreflight(ex)) return;
            PairedDevice dev = authenticate(ex);
            if (dev == null) { sendJson(ex, 401, "{\"error\":\"Unauthorized\"}"); return; }

            String body = readBody(ex);
            String barcode = extractJsonString(body, "barcode");
            if (barcode == null || barcode.isBlank()) {
                sendJson(ex, 400, "{\"error\":\"barcode is required\"}");
                return;
            }
            // Accept ANY barcode (including uncataloged items for Add Product form)
            liveScanQueue.add(new LiveScanEvent(dev.deviceId, dev.deviceName, barcode.trim(), Instant.now().toEpochMilli()));
            sendJson(ex, 200, "{\"accepted\":true}");
        });

        server.createContext("/api/v1/stocktake", ex -> {
            if (handleCorsPreflight(ex)) return;
            PairedDevice dev = authenticate(ex);
            if (dev == null) { sendJson(ex, 401, "{\"error\":\"Unauthorized\"}"); return; }

            // NOTE: In real production code, parse with Jackson/Gson inside a DB transaction.
            String body = readBody(ex);
            String batchId = extractJsonString(body, "batch_id");
            if (batchId == null || batchId.isBlank()) {
                sendJson(ex, 400, "{\"error\":\"batch_id is required\"}");
                return;
            }
            String cached = processedBatches.get(batchId);
            if (cached != null) { sendJson(ex, 200, cached); return; }

            int reconciled = 0;
            List<String> unmatched = new ArrayList<>();
            Matcher m = Pattern.compile("\\{[^}]*\"barcode_or_variant_id\"\\s*:\\s*\"([^\"]+)\"[^}]*\"counted_qty_scaled\"\\s*:\\s*(\\d+)[^}]*\\}").matcher(body);
            while (m.find()) {
                String code = m.group(1);
                long countedScaled = Long.parseLong(m.group(2));
                Product p = catalogByBarcode.get(code);
                if (p == null) {
                    unmatched.add("\"" + esc(code) + "\"");
                } else {
                    p.stockQuantityScaled = countedScaled; // SET final total (not delta!)
                    reconciled++;
                }
            }
            String resultJson = String.format("{\"reconciled_items\":%d,\"unmatched_codes\":[%s]}",
                reconciled, String.join(",", unmatched));
            processedBatches.put(batchId, resultJson);
            sendJson(ex, 200, resultJson);
        });

        server.start();
    }

    private PairedDevice authenticate(HttpExchange ex) {
        String auth = ex.getRequestHeaders().getFirst("Authorization");
        if (auth == null || !auth.startsWith("Bearer ")) return null;
        String token = auth.substring(7).trim();
        PairedDevice dev = devicesByTokenHash.get(sha256(token));
        return (dev != null && !dev.revoked) ? dev : null;
    }

    private static boolean handleCorsPreflight(HttpExchange ex) throws IOException {
        Headers h = ex.getResponseHeaders();
        h.set("Access-Control-Allow-Origin", "*");
        h.set("Access-Control-Allow-Headers", "Authorization, Content-Type");
        h.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        if ("OPTIONS".equalsIgnoreCase(ex.getRequestMethod())) {
            ex.sendResponseHeaders(204, -1);
            ex.close();
            return true;
        }
        return false;
    }

    private static void sendJson(HttpExchange ex, int status, String json) throws IOException {
        byte[] bytes = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) { os.write(bytes); }
    }

    private static String readBody(HttpExchange ex) throws IOException {
        try (InputStream is = ex.getRequestBody()) {
            return new String(is.readAllBytes(), StandardCharsets.UTF_8);
        }
    }

    private static String parseQueryParam(String rawQuery, String key) {
        if (rawQuery == null) return null;
        for (String pair : rawQuery.split("&")) {
            int idx = pair.indexOf('=');
            if (idx > 0 && pair.substring(0, idx).equals(key)) {
                return URLDecoder.decode(pair.substring(idx + 1), StandardCharsets.UTF_8);
            }
        }
        return null;
    }

    private static String extractJsonString(String json, String key) {
        Matcher m = Pattern.compile("\"" + Pattern.quote(key) + "\"\\s*:\\s*\"((?:\\\\.|[^\"])*)\"").matcher(json);
        return m.find() ? m.group(1) : null;
    }

    private String randomHexToken(int byteLen) {
        byte[] b = new byte[byteLen];
        random.nextBytes(b);
        StringBuilder sb = new StringBuilder(byteLen * 2);
        for (byte value : b) sb.append(String.format("%02x", value));
        return sb.toString();
    }

    private static String sha256(String input) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256").digest(input.getBytes(StandardCharsets.UTF_8));
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) sb.append(String.format("%02x", b));
            return sb.toString();
        } catch (Exception e) { throw new RuntimeException(e); }
    }

    private static String esc(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
```

---

#### Option B: Spring Boot (`@RestController`, Spring Boot 3.x)

Configure `server.address=0.0.0.0` and `server.port=47830` in `application.properties`.

```java
package com.example.pos.companion;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api/v1")
@CrossOrigin(origins = "*")
public class ScanqivoCompanionController {

    private final CompanionBridgeService bridgeService; // manages DB token hashes, pairing code, queue & catalog

    public ScanqivoCompanionController(CompanionBridgeService bridgeService) {
        this.bridgeService = bridgeService;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        return Map.of(
            "ok", true,
            "service", "universal-pos-companion",
            "protocol", 1,
            "business_id", bridgeService.getBusinessId()
        );
    }

    public record PairRequest(String pairing_code, String device_name, String public_key_hex) {}

    @PostMapping("/pair")
    public ResponseEntity<?> pair(@RequestBody PairRequest req) {
        if (req.device_name() == null || req.device_name().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Device name is required."));
        }
        return bridgeService.redeemPairingCode(req.pairing_code(), req.device_name().trim())
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Invalid or expired pairing code.")));
    }

    @GetMapping("/products/lookup")
    public ResponseEntity<?> lookup(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestParam("barcode") String barcode
    ) {
        var device = bridgeService.authenticateBearer(authHeader);
        if (device.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        return bridgeService.findProductByBarcode(barcode.trim())
            .<ResponseEntity<?>>map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Barcode not found.")));
    }

    public record LiveScanRequest(String barcode) {}

    @PostMapping("/scans/live")
    public ResponseEntity<?> liveScan(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestBody LiveScanRequest req
    ) {
        var device = bridgeService.authenticateBearer(authHeader);
        if (device.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        if (req.barcode() == null || req.barcode().isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Barcode is required."));
        }
        bridgeService.enqueueLiveScan(device.get(), req.barcode().trim());
        return ResponseEntity.ok(Map.of("accepted", true));
    }

    public record StocktakeLine(String barcode_or_variant_id, long counted_qty_scaled) {}
    public record StocktakeRequest(String batch_id, List<StocktakeLine> items) {}

    @PostMapping("/stocktake")
    @Transactional
    public ResponseEntity<?> stocktake(
        @RequestHeader(value = "Authorization", required = false) String authHeader,
        @RequestBody StocktakeRequest req
    ) {
        var device = bridgeService.authenticateBearer(authHeader);
        if (device.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Unauthorized"));
        }
        if (req.batch_id() == null || req.batch_id().isBlank() || req.items() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid stocktake payload."));
        }
        return ResponseEntity.ok(bridgeService.reconcileStocktakeBatch(req.batch_id(), req.items()));
    }
}
```

---

#### Option C: Jakarta EE (JAX-RS / Jakarta EE 10+)

Expose your application on port `47830` with context root `/` so routes match `/api/v1/...`.

```java
package com.example.pos.companion;

import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.util.List;
import java.util.Map;

@Path("/api/v1")
@RequestScoped
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ScanqivoCompanionResource {

    @Inject
    private CompanionBridgeBean bridgeBean; // @ApplicationScoped EJB / CDI bean

    public static class PairDto {
        public String pairing_code;
        public String device_name;
        public String public_key_hex;
    }

    public static class LiveScanDto {
        public String barcode;
    }

    public static class StocktakeLineDto {
        public String barcode_or_variant_id;
        public long counted_qty_scaled;
    }

    public static class StocktakeDto {
        public String batch_id;
        public List<StocktakeLineDto> items;
    }

    @GET
    @Path("/health")
    public Response health() {
        return Response.ok(Map.of(
            "ok", true,
            "service", "universal-pos-companion",
            "protocol", 1,
            "business_id", bridgeBean.getBusinessId()
        )).build();
    }

    @POST
    @Path("/pair")
    public Response pair(PairDto req) {
        if (req == null || req.device_name == null || req.device_name.isBlank()) {
            return Response.status(Response.Status.BAD_REQUEST)
                .entity(Map.of("error", "Device name is required.")).build();
        }
        return bridgeBean.redeemPairingCode(req.pairing_code, req.device_name.trim())
            .map(res -> Response.ok(res).build())
            .orElseGet(() -> Response.status(Response.Status.UNAUTHORIZED)
                .entity(Map.of("error", "Invalid or expired pairing code.")).build());
    }

    @GET
    @Path("/products/lookup")
    public Response lookup(@HeaderParam("Authorization") String auth, @QueryParam("barcode") String barcode) {
        var dev = bridgeBean.authenticateBearer(auth);
        if (dev.isEmpty()) {
            return Response.status(Response.Status.UNAUTHORIZED).entity(Map.of("error", "Unauthorized")).build();
        }
        if (barcode == null || barcode.isBlank()) {
            return Response.status(Response.Status.BAD_REQUEST).entity(Map.of("error", "barcode is required")).build();
        }
        return bridgeBean.lookupProduct(barcode.trim())
            .map(p -> Response.ok(p).build())
            .orElseGet(() -> Response.status(Response.Status.NOT_FOUND)
                .entity(Map.of("error", "Barcode not found.")).build());
    }

    @POST
    @Path("/scans/live")
    public Response liveScan(@HeaderParam("Authorization") String auth, LiveScanDto req) {
        var dev = bridgeBean.authenticateBearer(auth);
        if (dev.isEmpty()) {
            return Response.status(Response.Status.UNAUTHORIZED).entity(Map.of("error", "Unauthorized")).build();
        }
        if (req == null || req.barcode == null || req.barcode.isBlank()) {
            return Response.status(Response.Status.BAD_REQUEST).entity(Map.of("error", "barcode is required")).build();
        }
        bridgeBean.enqueueLiveScan(dev.get(), req.barcode.trim());
        return Response.ok(Map.of("accepted", true)).build();
    }

    @POST
    @Path("/stocktake")
    public Response stocktake(@HeaderParam("Authorization") String auth, StocktakeDto req) {
        var dev = bridgeBean.authenticateBearer(auth);
        if (dev.isEmpty()) {
            return Response.status(Response.Status.UNAUTHORIZED).entity(Map.of("error", "Unauthorized")).build();
        }
        if (req == null || req.batch_id == null || req.batch_id.isBlank() || req.items == null) {
            return Response.status(Response.Status.BAD_REQUEST).entity(Map.of("error", "Invalid stocktake payload")).build();
        }
        return Response.ok(bridgeBean.reconcileBatch(req.batch_id, req.items)).build();
    }
}
```
*(Add a Jakarta `ContainerResponseFilter` setting `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Headers: Authorization, Content-Type`, `Access-Control-Allow-Methods: GET, POST, OPTIONS`.)*

---

### 4.2 JavaScript / Node.js (Zero-Dependency `node:http`, Node 18+)

Great for Electron, Tauri (Node sidecar), Express, or local browser-based POS apps. Works with zero `npm` dependencies, or copy routes directly into Express.

```js
// scanqivo-bridge.mjs (run with: node scanqivo-bridge.mjs)
import http from 'node:http';
import crypto from 'node:crypto';

const PORT = 47830;
const BUSINESS_ID = 'store-001';
const PAIRING_TTL_MS = 180_000;

// In-memory state (back devices, catalog, and batches with SQLite/Postgres in production)
const catalogByBarcode = new Map([
  ['4791234567890', {
    product_variant_id: 'var-1001',
    product_name: 'Ceylon Tea 500g',
    variant_name: 'Pack',
    base_unit: 'pcs',
    selling_price_minor: 75000,   // 750.00
    stock_quantity_scaled: 10000, // 10 pcs
  }],
]);

const devicesByHash = new Map();
const processedBatches = new Map();
const liveScanQueue = [];
let activeTicket = null;

function sha256(val) {
  return crypto.createHash('sha256').update(val).digest('hex');
}

export function createPairingTicket(lanIp) {
  const code = String(crypto.randomInt(100000, 1000000));
  const exp = Date.now() + PAIRING_TTL_MS;
  activeTicket = { code, exp };
  return {
    v: 1,
    business_id: BUSINESS_ID,
    code,
    urls: [`http://${lanIp}:${PORT}`, `http://127.0.0.1:${PORT}`],
    exp,
  };
}

export function revokeDevice(deviceId) {
  for (const dev of devicesByHash.values()) {
    if (dev.deviceId === deviceId) dev.revoked = true;
  }
}

export function pollLiveScans() {
  return liveScanQueue.splice(0, liveScanQueue.length);
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  });
  res.end(JSON.stringify(data));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (err) { reject(err); }
    });
    req.on('error', reject);
  });
}

function authenticate(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  const dev = devicesByHash.get(sha256(token));
  return dev && !dev.revoked ? dev : null;
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});

  const url = new URL(req.url || '/', `http://127.0.0.1:${PORT}`);

  try {
    // 1. Health check
    if (req.method === 'GET' && url.pathname === '/api/v1/health') {
      return sendJson(res, 200, {
        ok: true,
        service: 'universal-pos-companion',
        protocol: 1,
        business_id: BUSINESS_ID,
      });
    }

    // 2. Pair phone
    if (req.method === 'POST' && url.pathname === '/api/v1/pair') {
      const body = await readJson(req);
      const code = String(body.pairing_code || '').trim();
      const deviceName = String(body.device_name || '').trim();
      if (!deviceName) return sendJson(res, 400, { error: 'Device name is required.' });

      if (!activeTicket || activeTicket.code !== code || Date.now() >= activeTicket.exp) {
        return sendJson(res, 401, { error: 'Invalid or expired pairing code.' });
      }
      activeTicket = null; // single-use

      const deviceToken = crypto.randomBytes(32).toString('hex');
      const deviceId = `dev-${crypto.randomUUID().slice(0, 8)}`;
      devicesByHash.set(sha256(deviceToken), { deviceId, deviceName, revoked: false });

      return sendJson(res, 200, {
        device_id: deviceId,
        device_token: deviceToken,
        business_id: BUSINESS_ID,
      });
    }

    // Protected routes require Bearer auth
    const device = authenticate(req);
    if (!device) return sendJson(res, 401, { error: 'Unauthorized' });

    // 3. Product lookup
    if (req.method === 'GET' && url.pathname === '/api/v1/products/lookup') {
      const barcode = (url.searchParams.get('barcode') || '').trim();
      const item = catalogByBarcode.get(barcode);
      if (!item) return sendJson(res, 404, { error: 'Barcode not found' });
      return sendJson(res, 200, item);
    }

    // 4. Live scan queue (accepts ANY barcode for Cart or Add Product form)
    if (req.method === 'POST' && url.pathname === '/api/v1/scans/live') {
      const body = await readJson(req);
      const barcode = String(body.barcode || '').trim();
      if (!barcode) return sendJson(res, 400, { error: 'Barcode is required.' });

      liveScanQueue.push({
        device_id: device.deviceId,
        device_name: device.deviceName,
        barcode,
        scanned_at_ms: Date.now(),
      });
      return sendJson(res, 200, { accepted: true });
    }

    // 5. Offline stocktake reconciliation (final stock totals)
    if (req.method === 'POST' && url.pathname === '/api/v1/stocktake') {
      const body = await readJson(req);
      const batchId = String(body.batch_id || '').trim();
      const items = Array.isArray(body.items) ? body.items : [];
      if (!batchId) return sendJson(res, 400, { error: 'batch_id is required.' });

      if (processedBatches.has(batchId)) {
        return sendJson(res, 200, processedBatches.get(batchId));
      }

      let reconciled = 0;
      const unmatched = [];
      for (const line of items) {
        const key = String(line.barcode_or_variant_id || '').trim();
        const countedScaled = Math.max(0, Math.round(Number(line.counted_qty_scaled || 0)));
        const prod = catalogByBarcode.get(key);
        if (!prod) {
          unmatched.push(key);
        } else {
          prod.stock_quantity_scaled = countedScaled; // SET final total
          reconciled += 1;
        }
      }

      const result = { reconciled_items: reconciled, unmatched_codes: unmatched };
      processedBatches.set(batchId, result);
      return sendJson(res, 200, result);
    }

    return sendJson(res, 404, { error: 'Route not found' });
  } catch {
    return sendJson(res, 400, { error: 'Malformed JSON request' });
  }
});

server.listen(PORT, '0.0.0.0', () => {
  const sampleQr = createPairingTicket('192.168.1.25');
  console.log(`Scanqivo Companion Bridge listening on http://0.0.0.0:${PORT}`);
  console.log('Sample QR Payload:', JSON.stringify(sampleQr));
});
```

---

### 4.3 Rust (`axum` + `tokio` + `serde` + `sha2` + `rand`)

Ideal for Tauri, egui, iced, or standalone Rust POS backends.

`Cargo.toml` dependencies:
```toml
axum = "0.8"
tokio = { version = "1", features = ["full"] }
serde = { version = "1", features = ["derive"] }
serde_json = "1"
sha2 = "0.10"
hex = "0.4"
rand = "0.9"
tower-http = { version = "0.6", features = ["cors"] }
```

`src/companion_bridge.rs`:
```rust
use axum::{
    extract::{Query, State},
    http::{HeaderMap, StatusCode},
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use sha2::{Digest, Sha256};
use std::{
    collections::{HashMap, VecDeque},
    sync::{Arc, Mutex},
    time::{SystemTime, UNIX_EPOCH},
};
use tower_http::cors::{Any, CorsLayer};

#[derive(Clone, Serialize)]
pub struct ProductRecord {
    pub product_variant_id: String,
    pub product_name: String,
    pub variant_name: String,
    pub base_unit: String,
    pub selling_price_minor: i64,
    pub stock_quantity_scaled: i64,
}

#[derive(Clone, Serialize)]
pub struct LiveScanEvent {
    pub device_id: String,
    pub device_name: String,
    pub barcode: String,
    pub scanned_at_ms: u128,
}

#[derive(Clone)]
struct PairedDevice {
    device_id: String,
    device_name: String,
    revoked: bool,
}

#[derive(Clone)]
struct PairingTicket {
    code: String,
    expires_at_ms: u128,
}

#[derive(Default)]
pub struct BridgeState {
    pub business_id: String,
    pairing_ticket: Option<PairingTicket>,
    devices_by_hash: HashMap<String, PairedDevice>,
    catalog: HashMap<String, ProductRecord>,
    scan_queue: VecDeque<LiveScanEvent>,
    processed_batches: HashMap<String, StocktakeResponse>,
}

type SharedState = Arc<Mutex<BridgeState>>;

impl BridgeState {
    pub fn create_pairing_qr(&mut self, lan_ip: &str, port: u16) -> serde_json::Value {
        let code = format!("{:06}", (rand::random::<u32>() % 900_000) + 100_000);
        let exp = now_ms() + 180_000;
        self.pairing_ticket = Some(PairingTicket { code: code.clone(), expires_at_ms: exp });
        serde_json::json!({
            "v": 1,
            "business_id": self.business_id,
            "code": code,
            "urls": [format!("http://{lan_ip}:{port}"), format!("http://127.0.0.1:{port}")],
            "exp": exp
        })
    }

    pub fn drain_live_scans(&mut self) -> Vec<LiveScanEvent> {
        self.scan_queue.drain(..).collect()
    }
}

fn now_ms() -> u128 {
    SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_millis()
}

fn sha256_hex(input: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

fn extract_auth_device(headers: &HeaderMap, state: &BridgeState) -> Option<PairedDevice> {
    let auth = headers.get("authorization")?.to_str().ok()?;
    let token = auth.strip_prefix("Bearer ")?.trim();
    let dev = state.devices_by_hash.get(&sha256_hex(token))?;
    (!dev.revoked).then(|| dev.clone())
}

fn err_json(status: StatusCode, msg: &str) -> (StatusCode, Json<serde_json::Value>) {
    (status, Json(serde_json::json!({ "error": msg })))
}

async fn health(State(st): State<SharedState>) -> Json<serde_json::Value> {
    let s = st.lock().unwrap();
    Json(serde_json::json!({
        "ok": true,
        "service": "universal-pos-companion",
        "protocol": 1,
        "business_id": s.business_id,
    }))
}

#[derive(Deserialize)]
struct PairRequest {
    pairing_code: String,
    device_name: String,
}

async fn pair(
    State(st): State<SharedState>,
    Json(req): Json<PairRequest>,
) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)> {
    let name = req.device_name.trim();
    if name.is_empty() {
        return Err(err_json(StatusCode::BAD_REQUEST, "Device name is required."));
    }

    let mut s = st.lock().unwrap();
    let valid = match &s.pairing_ticket {
        Some(t) => t.code == req.pairing_code.trim() && now_ms() < t.expires_at_ms,
        None => false,
    };
    if !valid {
        return Err(err_json(StatusCode::UNAUTHORIZED, "Invalid or expired pairing code."));
    }
    s.pairing_ticket = None; // one-time use

    let random_bytes: [u8; 32] = rand::random();
    let raw_token = hex::encode(random_bytes);
    let device_id = format!("dev-{}", &hex::encode(&random_bytes[..4]));
    s.devices_by_hash.insert(
        sha256_hex(&raw_token),
        PairedDevice { device_id: device_id.clone(), device_name: name.to_string(), revoked: false },
    );

    Ok(Json(serde_json::json!({
        "device_id": device_id,
        "device_token": raw_token,
        "business_id": s.business_id,
    })))
}

#[derive(Deserialize)]
struct LookupQuery {
    barcode: String,
}

async fn lookup(
    State(st): State<SharedState>,
    headers: HeaderMap,
    Query(q): Query<LookupQuery>,
) -> Result<Json<ProductRecord>, (StatusCode, Json<serde_json::Value>)> {
    let s = st.lock().unwrap();
    if extract_auth_device(&headers, &s).is_none() {
        return Err(err_json(StatusCode::UNAUTHORIZED, "Unauthorized"));
    }
    match s.catalog.get(q.barcode.trim()) {
        Some(p) => Ok(Json(p.clone())),
        None => Err(err_json(StatusCode::NOT_FOUND, "Barcode not found")),
    }
}

#[derive(Deserialize)]
struct LiveScanRequest {
    barcode: String,
}

async fn live_scan(
    State(st): State<SharedState>,
    headers: HeaderMap,
    Json(req): Json<LiveScanRequest>,
) -> Result<Json<serde_json::Value>, (StatusCode, Json<serde_json::Value>)> {
    let mut s = st.lock().unwrap();
    let Some(dev) = extract_auth_device(&headers, &s) else {
        return Err(err_json(StatusCode::UNAUTHORIZED, "Unauthorized"));
    };
    let code = req.barcode.trim();
    if code.is_empty() {
        return Err(err_json(StatusCode::BAD_REQUEST, "Barcode is required."));
    }
    s.scan_queue.push_back(LiveScanEvent {
        device_id: dev.device_id,
        device_name: dev.device_name,
        barcode: code.to_string(),
        scanned_at_ms: now_ms(),
    });
    Ok(Json(serde_json::json!({ "accepted": true })))
}

#[derive(Deserialize)]
struct StocktakeItem {
    barcode_or_variant_id: String,
    counted_qty_scaled: i64,
}

#[derive(Deserialize)]
struct StocktakeRequest {
    batch_id: String,
    items: Vec<StocktakeItem>,
}

#[derive(Clone, Serialize)]
struct StocktakeResponse {
    reconciled_items: usize,
    unmatched_codes: Vec<String>,
}

async fn stocktake(
    State(st): State<SharedState>,
    headers: HeaderMap,
    Json(req): Json<StocktakeRequest>,
) -> Result<Json<StocktakeResponse>, (StatusCode, Json<serde_json::Value>)> {
    let mut s = st.lock().unwrap();
    if extract_auth_device(&headers, &s).is_none() {
        return Err(err_json(StatusCode::UNAUTHORIZED, "Unauthorized"));
    }
    if let Some(prev) = s.processed_batches.get(&req.batch_id) {
        return Ok(Json(prev.clone()));
    }

    let mut reconciled = 0;
    let mut unmatched = Vec::new();
    for item in req.items {
        let code = item.barcode_or_variant_id.trim().to_string();
        if let Some(prod) = s.catalog.get_mut(&code) {
            prod.stock_quantity_scaled = item.counted_qty_scaled.max(0);
            reconciled += 1;
        } else {
            unmatched.push(code);
        }
    }

    let resp = StocktakeResponse { reconciled_items: reconciled, unmatched_codes: unmatched };
    s.processed_batches.insert(req.batch_id, resp.clone());
    Ok(Json(resp))
}

pub async fn run_bridge(state: SharedState) {
    let app = Router::new()
        .route("/api/v1/health", get(health))
        .route("/api/v1/pair", post(pair))
        .route("/api/v1/products/lookup", get(lookup))
        .route("/api/v1/scans/live", post(live_scan))
        .route("/api/v1/stocktake", post(stocktake))
        .layer(CorsLayer::new().allow_origin(Any).allow_methods(Any).allow_headers(Any))
        .with_state(state);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:47830").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

---

### 4.4 Python (FastAPI, Python 3.10+)

Ideal for PyQt6, Tkinter, CustomTkinter, or Odoo/Python POS backends. Read `live_scan_queue.get_nowait()` on a UI timer in your desktop window.

Install:
```bash
pip install fastapi uvicorn
```

`scanqivo_bridge.py`:
```python
import hashlib
import queue
import secrets
import time
import uuid
from threading import Lock
from typing import Dict, List, Optional

from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

BUSINESS_ID = "store-001"
PAIRING_TTL_MS = 180_000

app = FastAPI(title="Scanqivo External POS Companion Bridge")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["Authorization", "Content-Type"],
)

# Return {"error": "..."} on HTTP errors as expected by Scanqivo
@app.exception_handler(HTTPException)
async def http_exc_handler(_request, exc: HTTPException):
    return JSONResponse(status_code=exc.status_code, content={"error": str(exc.detail)})

state_lock = Lock()
live_scan_queue: "queue.Queue[dict]" = queue.Queue()
active_ticket: Optional[dict] = None
devices_by_hash: Dict[str, dict] = {}
processed_batches: Dict[str, dict] = {}
catalog_by_barcode: Dict[str, dict] = {
    "4791234567890": {
        "product_variant_id": "var-1001",
        "product_name": "Ceylon Tea 500g",
        "variant_name": "Pack",
        "base_unit": "pcs",
        "selling_price_minor": 75000,
        "stock_quantity_scaled": 10000,
    }
}


def sha256_hex(val: str) -> str:
    return hashlib.sha256(val.encode("utf-8")).hexdigest()


def create_pairing_qr_payload(lan_ip: str, port: int = 47830) -> dict:
    global active_ticket
    code = f"{secrets.randbelow(900000) + 100000}"
    exp_ms = int(time.time() * 1000) + PAIRING_TTL_MS
    with state_lock:
        active_ticket = {"code": code, "exp": exp_ms}
    return {
        "v": 1,
        "business_id": BUSINESS_ID,
        "code": code,
        "urls": [f"http://{lan_ip}:{port}", f"http://127.0.0.1:{port}"],
        "exp": exp_ms,
    }


def authenticate(authorization: Optional[str]) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized")
    token = authorization[7:].strip()
    dev = devices_by_hash.get(sha256_hex(token))
    if not dev or dev["revoked"]:
        raise HTTPException(status_code=401, detail="Scanner revoked or unknown")
    return dev


@app.get("/api/v1/health")
def health():
    return {
        "ok": True,
        "service": "universal-pos-companion",
        "protocol": 1,
        "business_id": BUSINESS_ID,
    }


class PairRequest(BaseModel):
    pairing_code: str
    device_name: str
    public_key_hex: Optional[str] = None


@app.post("/api/v1/pair")
def pair(req: PairRequest):
    global active_ticket
    name = req.device_name.strip()
    if not name:
        raise HTTPException(status_code=400, detail="Device name is required.")

    now_ms = int(time.time() * 1000)
    with state_lock:
        if not active_ticket or active_ticket["code"] != req.pairing_code.strip() or now_ms >= active_ticket["exp"]:
            raise HTTPException(status_code=401, detail="Invalid or expired pairing code.")
        active_ticket = None

        raw_token = secrets.token_hex(32)
        device_id = f"dev-{uuid.uuid4().hex[:8]}"
        devices_by_hash[sha256_hex(raw_token)] = {
            "device_id": device_id,
            "device_name": name,
            "revoked": False,
        }

    return {
        "device_id": device_id,
        "device_token": raw_token,
        "business_id": BUSINESS_ID,
    }


@app.get("/api/v1/products/lookup")
def lookup(barcode: str = Query(...), authorization: Optional[str] = Header(default=None)):
    authenticate(authorization)
    item = catalog_by_barcode.get(barcode.strip())
    if not item:
        raise HTTPException(status_code=404, detail="Barcode not found")
    return item


class LiveScanRequest(BaseModel):
    barcode: str


@app.post("/api/v1/scans/live")
def live_scan(req: LiveScanRequest, authorization: Optional[str] = Header(default=None)):
    dev = authenticate(authorization)
    code = req.barcode.strip()
    if not code:
        raise HTTPException(status_code=400, detail="Barcode is required.")

    live_scan_queue.put({
        "device_id": dev["device_id"],
        "device_name": dev["device_name"],
        "barcode": code,
        "scanned_at_ms": int(time.time() * 1000),
    })
    return {"accepted": True}


class StocktakeLine(BaseModel):
    barcode_or_variant_id: str
    counted_qty_scaled: int


class StocktakeRequest(BaseModel):
    batch_id: str
    items: List[StocktakeLine]


@app.post("/api/v1/stocktake")
def stocktake(req: StocktakeRequest, authorization: Optional[str] = Header(default=None)):
    authenticate(authorization)
    if not req.batch_id.strip():
        raise HTTPException(status_code=400, detail="batch_id is required.")

    with state_lock:
        if req.batch_id in processed_batches:
            return processed_batches[req.batch_id]

        reconciled = 0
        unmatched = []
        for line in req.items:
            key = line.barcode_or_variant_id.strip()
            prod = catalog_by_barcode.get(key)
            if not prod:
                unmatched.append(key)
            else:
                prod["stock_quantity_scaled"] = max(0, line.counted_qty_scaled)
                reconciled += 1

        result = {"reconciled_items": reconciled, "unmatched_codes": unmatched}
        processed_batches[req.batch_id] = result
        return result


if __name__ == "__main__":
    import json
    import uvicorn

    print("Sample Pairing QR JSON:", json.dumps(create_pairing_qr_payload("192.168.1.25")))
    uvicorn.run(app, host="0.0.0.0", port=47830)
```

---

## 5. Testing Checklist for Third-Party Developers

1. **Test over USB without Wi-Fi (optional):** Run `adb reverse tcp:47830 tcp:47830` and include `http://127.0.0.1:47830` in your pairing QR `urls` array.
2. **Verify `/api/v1/health`:** Confirm `GET http://<LAN_IP>:47830/api/v1/health` returns `"service": "universal-pos-companion"` and `"ok": true`.
3. **Verify Pairing:** Scan the QR (or type LAN URL + 6-digit code in Scanqivo **Manual Code**). Check `exp` is in milliseconds.
4. **Verify Live Scan (Cart + Add Product):**
   - Scan an **existing** barcode -> confirm your POS Cart adds/increments it.
   - Scan an **uncataloged** barcode -> confirm `/api/v1/scans/live` still returns `200 {"accepted": true}` and populates your Add Product dialog.
5. **Verify Lookup (`404` & `200`):** Confirm prices render as `/ 100`, stocks render as `/ 1000`, and `404` triggers Scanqivo's **Send to Desktop (Add Product)** fallback button.
6. **Verify Stocktake Modes:**
   - Upload in **+ Add to POS Stock** -> verify Scanqivo adds counted quantity onto existing POS stock and sets the new total.
   - Upload in **Replace POS Stock** -> verify your server sets stock to `counted_qty_scaled` and records `unmatched_codes` without failing valid items.
7. **Verify Revocation:** Mark the device revoked on desktop -> confirm the next Scanqivo action clears credentials and prompts to re-pair.

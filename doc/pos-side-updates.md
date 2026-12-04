# Desktop POS (`E:\RUST\pos`) — Recommended Updates Before Mobile Integration

> **Target Repo:** `E:\RUST\pos` (Tauri + Rust + Svelte 5)  
> **Companion Protocol:** `v1` (`TCP:47830`)  
> **Summary:** Your Rust POS backend (`pos-companion-api` + `pos-retail::companion_service` + `PosCheckoutView.svelte`) **already implements** all required v1 endpoints. However, auditing the source code revealed **2 important fixes**, **1 UX gap**, and **3 optional quality-of-life upgrades** to apply on the POS side before testing with Scanqivo on your Samsung A05.

---

## Quick Checklist

| Priority | Item | File in `E:\RUST\pos` | Status |
| :--- | :--- | :--- | :--- |
| **Must Check** | Enable `CompanionScanner` module & allow Windows Firewall | Desktop Settings UI / Windows | Config check |
| **Recommended (Bug Fix)** | Loop TCP reads until full `Content-Length` body arrives | `crates/pos-companion-api/src/lib.rs` | Single `read()` risk |
| **Recommended (UX)** | Render a visual QR code for `qr_payload_json` | `apps/desktop/src/lib/components/MaintenancePanel.svelte` | Text-only currently |
| **Recommended (LAN)** | Enumerate real NIC LAN IPs (your network uses `192.168.8.x`) + URL-decode `barcode` | `crates/pos-companion-api/src/lib.rs` | Hardcodes `192.168.1.1` probe |
| **Optional (QoL)** | Auto-refresh paired devices while pairing + auto-start bridge | `MaintenancePanel.svelte`, `src-tauri` | Nice to have |
| **Optional (Future)** | mDNS broadcast (`_universalpos._tcp.local.`) | `crates/pos-companion-api/src/lib.rs` | Skip for v1 |

---

## 1. Fixes & Improvements to Make in `E:\RUST\pos`

### 1.1 Fix Partial TCP Reads in `handle_http_connection` *(High Priority)*
**File:** `E:\RUST\pos\crates\pos-companion-api\src\lib.rs` (lines `298–357`)

**Current behavior:**
```rust
let mut buf = vec![0_u8; 65_536];
let n = stream.read(&mut buf).await?;
```
`stream.read()` only reads **one TCP chunk**. On Android (`OkHttp` / React Native `fetch`), `POST` requests (`POST /api/v1/pair`, `POST /api/v1/scans/live`, `POST /api/v1/stocktake`) frequently arrive as **2 packets**: HTTP headers in packet 1, JSON body in packet 2. If packet 1 arrives alone, `body` is empty (`""`) and Rust returns `400 Bad Request: {"error":"invalid JSON body"}` or `invalid pairing JSON`.

**What to update:**
Read in a loop until `\r\n\r\n` (end of headers) is received, parse `Content-Length`, and keep reading until `body.len() >= content_length` (with a max payload cap such as `1_048_576` bytes and a 5-second read timeout).

Example helper replacement for `handle_http_connection`:
```rust
async fn read_http_request(stream: &mut TcpStream) -> std::io::Result<Vec<u8>> {
    const MAX_REQ_BYTES: usize = 1_048_576; // 1 MB
    let mut data = Vec::with_capacity(4096);
    let mut chunk = [0_u8; 4096];
    let mut header_end: Option<usize> = None;
    let mut expected_total: Option<usize> = None;

    loop {
        let n = tokio::time::timeout(
            std::time::Duration::from_secs(5),
            stream.read(&mut chunk),
        )
        .await
        .map_err(|_| std::io::Error::new(std::io::ErrorKind::TimedOut, "http read timeout"))??;

        if n == 0 {
            break;
        }
        data.extend_from_slice(&chunk[..n]);
        if data.len() > MAX_REQ_BYTES {
            return Err(std::io::Error::new(
                std::io::ErrorKind::InvalidData,
                "request too large",
            ));
        }

        if header_end.is_none()
            && let Some(pos) = data.windows(4).position(|w| w == b"\r\n\r\n")
        {
            let h_end = pos + 4;
            header_end = Some(h_end);
            let head_str = String::from_utf8_lossy(&data[..pos]);
            let content_len = head_str
                .lines()
                .find_map(|line| {
                    let (k, v) = line.split_once(':')?;
                    if k.trim().eq_ignore_ascii_case("content-length") {
                        v.trim().parse::<usize>().ok()
                    } else {
                        None
                    }
                })
                .unwrap_or(0);
            expected_total = Some(h_end + content_len);
        }

        if let Some(total) = expected_total
            && data.len() >= total
        {
            break;
        }
    }
    Ok(data)
}
```

---

### 1.2 Render a Visual QR Code in `MaintenancePanel.svelte` *(High UX Value)*
**File:** `E:\RUST\pos\apps\desktop\src\lib\components\MaintenancePanel.svelte` (lines `275–280`)

**Current behavior:**
```svelte
{#if pairingTicket}
  <div class="card">
    <div>Pairing Code (180s TTL): <strong class="big-code">{pairingTicket.pairing_code}</strong></div>
    <small class="mono">{pairingTicket.qr_payload_json}</small>
  </div>
{/if}
```
Right now it prints `qr_payload_json` as text, not a scannable QR image.

**What to update:**
1. In `E:\RUST\pos\apps\desktop`:
   ```bash
   npm install qrcode
   npm install -D @types/qrcode
   ```
2. Convert `pairingTicket.qr_payload_json` to a data URL (`QRCode.toDataURL(...)`) inside `handleGeneratePairing()` and render `<img src={qrDataUrl} alt="Pairing QR" width="200" height="200" />` inside the `.card` (keeping `pairing_code` and `lan_urls` displayed right next to it as a manual fallback).

*(Note: Even if you don't render the QR yet, Scanqivo's Pair screen will support **both** QR scanning and Manual Entry of LAN URL + 6-digit code.)*

---

### 1.3 Improve `discover_lan_urls` & URL-Decode `handle_lookup` *(Recommended)*
**File:** `E:\RUST\pos\crates\pos-companion-api\src\lib.rs`

1. **`discover_lan_urls` (lines `282–296`):**
   - Currently runs `sock.connect("192.168.1.1:80")` to guess the local IP, then appends `127.0.0.1`.
   - Your local network uses `192.168.8.x` (and shops may use `10.x.x.x` or `172.16.x.x`). If the Windows machine has multiple adapters (VirtualBox/WSL/VPN + Wi-Fi), `discover_lan_urls` may pick the wrong adapter or miss Wi-Fi.
   - **Recommendation:** Add the `if-addrs` crate to `crates/pos-companion-api/Cargo.toml` and include **all non-loopback IPv4 interface addresses** (`!iface.is_loopback() && ip.is_ipv4()`) before `http://127.0.0.1:{port}`—or probe `"8.8.8.8:80"` / `"192.168.8.1:80"` as fallback. Scanqivo's `resolveReachableUrl(qr.urls)` will automatically test every URL in `urls` and pick the working Wi-Fi IP!

2. **`handle_lookup` query decoding (lines `541–547`):**
   - Currently splits `barcode=` raw without percent-decoding (`%2F`, `%2B`, `%20`, etc.).
   - Adding simple percent-decoding (e.g., via `urlencoding` crate or a 10-line helper) ensures QR values containing `/` or spaces look up accurately.

---

## 2. Optional Quality-of-Life Upgrades (Can Do Anytime)

1. **Auto-Refresh Paired Devices List (`MaintenancePanel.svelte`):**
   - When the phone calls `POST /api/v1/pair`, the device is inserted into SQLite, but `MaintenancePanel.svelte` doesn't show it until `refreshCompanion()` is triggered.
   - Add a **Refresh** button (or poll `listCompanionDevicesCmd()` every `2.5s` while `pairingTicket` is visible and not expired) so the newly paired phone appears immediately.

2. **Auto-Start Companion Bridge on Desktop Login (`src-tauri`):**
   - Currently `state.companion_bridge` starts as `None`, so after reopening the desktop app, the cashier must open **Settings → Mobile Scanner → Start LAN Bridge**.
   - Persisting an `auto_start_companion_bridge` toggle in store settings and starting `CompanionBridge` after login avoids extra clicks every morning.

3. **mDNS Auto-Discovery (`_universalpos._tcp.local.`):**
   - `CompanionServerConfig` already defines `mdns_service_type: "_universalpos._tcp.local."`.
   - **Not needed for v1:** Your QR ticket already carries `urls`, and Scanqivo only needs mDNS if the shop PC's IP changes frequently without a static router DHCP reservation. Also, mDNS in Expo requires a custom native library (`react-native-zeroconf`) that does not run in Expo Go. Stick to QR + Manual URL + health ping for v1.

---

## 3. Pre-Test Environment Checklist (Before Testing Together)

1. **Desktop License / Module Enabled:** In Desktop POS **Settings → Modules**, verify **Companion Scanner** (`ModuleId::CompanionScanner`) is **Active**.
2. **Start Bridge:** Open **Settings → Mobile Scanner → Start LAN Bridge** (confirm status shows `RUNNING (0.0.0.0:47830)`).
3. **Windows Firewall:** Allow `universal-pos-desktop` on **Private** networks if prompted, and ensure your Windows Wi-Fi profile is set to **Private** (not Public, which blocks inbound port `47830`).
4. **Same Wi-Fi Subnet (or USB `adb reverse`):**
   - Over Wi-Fi: Phone (Samsung A05) and PC must be on the same Wi-Fi router (AP/client isolation disabled).
   - Over USB cable (no Wi-Fi needed): `adb reverse tcp:47830 tcp:47830` lets Scanqivo reach `http://127.0.0.1:47830`.

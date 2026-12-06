Searched docs.expo.dev for site:docs.expo.dev/eas/environment-variables env:push --path .env

That confirms it — **`Environment: preview` had no variables**, so your APK was built with empty Firebase and Supabase keys and crashed immediately on startup.

`eas env:push` looks for `.env.local` by default, so pass `--path .env`:

1. **Push `.env` to EAS `preview`:**
   ```bash
   npx eas-cli@latest env:push --environment preview --path .env
   ```
   *(If prompted for variable visibility, choose **Plaintext** so `EXPO_PUBLIC_*` values are embedded into the JS bundle — do not use Secret for `EXPO_PUBLIC_*` variables.)*

2. **Verify they are saved:**
   ```bash
   npx eas-cli@latest env:list --environment preview
   ```

3. **Rebuild and install the new APK:**
   ```bash
   npx eas-cli@latest build -p android --profile preview
   ```
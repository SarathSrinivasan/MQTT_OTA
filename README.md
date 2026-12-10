<<<<<<< HEAD
# TESTING BOOTLOADER — final responsive OTA workspaces

- Firmware OTA is the only OTA entry in the sidebar. It opens the MQTT or USART choice.
- MQTT OTA and USART OTA are separate pages. Each has BIN selection, update controls and a dedicated right-side live console.
- All MQTT broker/topic settings remain on Connectivity.
- All USART peripheral, baud-rate and USB-UART adapter configuration is on Connectivity → USART connectivity and serial profile. USART OTA no longer repeats those settings; it uses the saved profile and offers only Connect configured adapter / Disconnect.
- Configure and authorize the USB-UART adapter in Connectivity once. The browser permission remains available to the same origin; the USART OTA page reopens the saved permitted adapter using its USB VID/PID.
- The browser's native serial permission dialog is a browser security surface and cannot be drawn inside the webpage.
- MQTT and USART share a one-connection-at-a-time lock.
- Desktop OTA workspaces fit the viewport with internal console/controls sizing. Smaller screens switch to a responsive stacked layout and may scroll vertically where the available screen height requires it.
- Web Serial requires Chrome/Edge on localhost or HTTPS; do not open from file://.
- MQTT browser connection uses WebSocket/WSS; the EC200U uses MQTT/TCP to the same broker and matching topics.
- OTA protocol is unchanged: MQTT BEGIN/DATA/END with BEGIN_OK/ACK/OTA_SUCCESS; serial UPD1 header and 256-byte blocks.
- Firmware image validation still uses the existing configured application address/range. Verify it against the actual MCU linker script before programming.
- Syntax/layout checks do not constitute physical hardware validation.

## Final audit and device-management additions

- **MQTT OTA** and **USART OTA** remain separate workspaces, with a direct switch link at the top of each page.
- MQTT OTA keeps its live device console. `OTA_READY` is displayed from the configured status topic and is required before the update button is enabled.
- Device profiles support add, edit, delete, activate, import and export. Each profile stores its own device ID, broker WebSocket endpoint, command/status topics and optional credentials in browser local storage.
- Successful and failed MQTT/USART OTA attempts are recorded locally with completion timestamp, transport, device ID, BIN filename, byte count, CRC32, elapsed duration, result and confirmation/error evidence.
- Transfer history exports as `.xlsx` when the SheetJS library can be loaded; otherwise it exports Excel-compatible `.csv`.
- MQTT `OTA_SUCCESS` is recorded as staging validation, not proof that the application has booted. USART `IMAGE_VALID` is recorded as bootloader validation. Device-side install/boot confirmation requires a firmware status message and is not inferred by this web app.

## Browser requirements

Use Chrome or Edge. Web Serial requires `localhost` or HTTPS (not a direct `file://` page in browsers that restrict Web Serial). MQTT.js and Excel export use CDN libraries, so internet access is required for those libraries. All device profiles and transfer history are local to the browser unless separately exported.


## Latest UI and serial reliability updates
- Connectivity includes a timestamped live console for MQTT connection events, device status payloads, and USART serial output. Use Clear console or Export log for bench records.
- The sidebar logo now uses a vector mark and scales with the responsive layout.
- Dashboard cards and engineering panels use responsive columns to reduce unnecessary page scrolling and prevent horizontal overflow when browser zoom changes.
- USART receive buffering is bounded, text acknowledgements are searched across the full retained buffer, and a failed serial open attempts to release reader/writer locks and close the port. A pre-existing `BL_READY` message is retained rather than discarded before OTA starts.
- The selected STM32 USART label still represents physical wiring only; the browser COM-port chooser selects the USB-UART adapter and cannot reroute MCU pins.

The serial reliability changes are browser-side safeguards. They do not replace verifying TX/RX cross-wiring, common ground, 3.3 V logic, correct baud rate, MCU UART pin alternate-function setup, bootloader receive timing, and the firmware's UPD1/ACK protocol on the actual board.
=======
# MQTT_OTA
>>>>>>> efbb87751c68efdce7bbf4a39c67473634b0e1e8

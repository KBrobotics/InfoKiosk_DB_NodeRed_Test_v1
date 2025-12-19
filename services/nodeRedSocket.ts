
// Ten serwis obsługuje połączenie WebSocket z NodeRED.
type ScanCallback = (data: { type: 'rfid' | 'button' | 'db_status', value: string }) => void;
type StatusCallback = (isConnected: boolean, error?: string) => void;

class NodeRedSocket {
  private ws: WebSocket | null = null;
  private listeners: ScanCallback[] = [];
  private statusListeners: StatusCallback[] = [];
  
  private url: string = localStorage.getItem('nodeRed_url') || "ws://localhost:1880/ws/rfid"; 
  
  private reconnectInterval: number = 5000;
  private shouldReconnect: boolean = true;
  private isConnected: boolean = false;
  private lastError: string | undefined = undefined;

  public getUrl(): string {
    return this.url;
  }

  public setUrl(newUrl: string) {
    let formattedUrl = newUrl.trim();
    if (formattedUrl.length === 0) return;
    if (formattedUrl.startsWith('http://')) formattedUrl = formattedUrl.replace('http://', 'ws://');
    else if (formattedUrl.startsWith('https://')) formattedUrl = formattedUrl.replace('https://', 'wss://');
    if (!formattedUrl.startsWith('ws://') && !formattedUrl.startsWith('wss://')) formattedUrl = `ws://${formattedUrl}`;
    
    this.url = formattedUrl;
    localStorage.setItem('nodeRed_url', formattedUrl);
    this.disconnect();
    this.connect();
  }

  public connect() {
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) return;
    this.shouldReconnect = true;

    try {
      this.ws = new WebSocket(this.url);
      this.ws.onopen = () => {
        this.lastError = undefined;
        this.setConnected(true);
      };

      this.ws.onmessage = (event) => {
        try {
          let payload: any = {};
          try {
            payload = JSON.parse(event.data);
          } catch {
            const str = event.data.toString().trim();
            if (str === 'BTN_GREEN' || str === 'BTN_RED') payload = { type: 'button', value: str };
            else payload = { rfid: str };
          }

          if (payload.type === 'button' || payload.button) {
             this.notifyListeners({ type: 'button', value: payload.value || payload.button });
          } else if (payload.type === 'db_status') {
             this.notifyListeners({ type: 'db_status', value: payload.value });
          } else if (payload.rfid || payload.payload || payload.id) {
             this.notifyListeners({ type: 'rfid', value: payload.rfid || payload.payload || payload.id });
          }
        } catch (e) { console.error("WS Parse Error", e); }
      };

      this.ws.onclose = () => {
        this.setConnected(false);
        if (this.shouldReconnect) setTimeout(() => this.connect(), this.reconnectInterval);
      };

      this.ws.onerror = () => this.ws?.close();
    } catch (err) { this.setConnected(false); }
  }

  public disconnect() {
    this.shouldReconnect = false;
    if (this.ws) { this.ws.close(); this.ws = null; }
    this.setConnected(false);
  }

  public send(data: any) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify(data));
  }

  public subscribe(callback: ScanCallback) {
    this.listeners.push(callback);
    return () => { this.listeners = this.listeners.filter(cb => cb !== callback); };
  }

  public onStatusChange(callback: StatusCallback) {
    this.statusListeners.push(callback);
    callback(this.isConnected, this.lastError);
    return () => { this.statusListeners = this.statusListeners.filter(cb => cb !== callback); };
  }

  private notifyListeners(data: { type: 'rfid' | 'button' | 'db_status', value: string }) {
    this.listeners.forEach(cb => cb(data));
  }

  private setConnected(status: boolean) {
    if (this.isConnected !== status) {
      this.isConnected = status;
      this.statusListeners.forEach(cb => cb(this.isConnected, this.lastError));
    }
  }
}

export const nodeRedSocket = new NodeRedSocket();

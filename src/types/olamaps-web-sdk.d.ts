declare module 'olamaps-web-sdk' {
  export class OlaMaps {
    constructor(config: { apiKey: string });
    init(config: {
      container: HTMLElement;
      center: [number, number];
      zoom: number;
    }): unknown;
  }
}

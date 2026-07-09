export class WeatherService {
  private static forecasts: string[] = [
    "☀️ Clear sailing skies on the Grand Line. Tailwind blowing North-West.",
    "☁️ Overcast skies. Minor risk of spontaneous Knock-up Streams in adjacent currents.",
    "🌪️ Storm warnings! High winds and rough tides. Secure the deck anchors.",
    "🌫️ Thick ocean fog rolling in. Observation Haki training recommended for navigation.",
    "⚡ Unstable weather. Lightning strikes reported near target island quadrants.",
    "🌈 Clear waters with double rainbows. Excellent day for setting sail and exploring."
  ];

  /**
   * Generates a weather report rotated daily.
   */
  static getDailyForecast(): string {
    const day = new Date().getDate();
    return this.forecasts[day % this.forecasts.length];
  }
}

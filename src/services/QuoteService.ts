export class QuoteService {
  private static quotes: string[] = [
    "The horizon isn't a limit; it's a invitation to sail further than anyone ever has.",
    "A captain is defined not by the calmness of the seas, but by how they guide their crew through the storm.",
    "The greatest treasure isn't buried in gold, but in the strength of character built on the journey.",
    "No wind is favorable to a ship that has no charted destination. Choose your course with conviction.",
    "Every scar you carry is a record of a battle you survived and a lesson that made you stronger.",
    "Do not fear the deep waters. The legendary beasts of the ocean only test the resolve of the true explorers.",
    "Your dreams are not foolish. They are the anchors that keep you steady when the waves of doubt rise high.",
    "A journey of a thousand leagues begins with a single, courageous departure from the safe harbor.",
    "Inherited will is nothing without the personal daily discipline to carry it forward.",
    "The grandest line is the one you draw yourself. Chart your own legend day by day."
  ];

  /**
   * Retrieves a pseudo-random quote rotated daily based on calendar date.
   */
  static getDailyQuote(): string {
    const day = new Date().getDate();
    return this.quotes[day % this.quotes.length];
  }
}

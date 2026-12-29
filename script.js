// The page works without this file, apart from two small things:
// the MarketLens mini ranking and the "Copy email" button.

{
  // ---------- MarketLens mini ranking ----------

  // Each city's score out of 100 for sales, transactions, growth and range.
  // Copied from data/processed/city_metrics.csv in the MarketLens repo.
  const cities = [
    ["Quito", 100, 100, 52.38, 75.61],
    ["Daule", 90.48, 85.71, 66.67, 100],
    ["Ambato", 85.71, 90.48, 76.19, 36.59],
    ["Cayambe", 95.24, 95.24, 57.14, 9.76],
    ["Cuenca", 80.95, 66.67, 80.95, 75.61],
    ["Esmeraldas", 71.43, 71.43, 95.24, 36.59],
    ["Machala", 76.19, 47.62, 90.48, 75.61],
    ["Loja", 61.9, 80.95, 38.1, 36.59],
    ["Babahoyo", 66.67, 76.19, 33.33, 36.59],
    ["Guayaquil", 52.38, 57.14, 47.62, 75.61],
    ["Manta", 47.62, 23.81, 71.43, 36.59],
    ["Libertad", 57.14, 38.1, 4.76, 75.61],
    ["Santo Domingo", 42.86, 28.57, 42.86, 75.61],
    ["Riobamba", 23.81, 52.38, 61.9, 36.59],
    ["Ibarra", 19.05, 61.9, 28.57, 36.59],
    ["El Carmen", 28.57, 9.52, 85.71, 0],
    ["Quevedo", 38.1, 19.05, 9.52, 75.61],
    ["Guaranda", 33.33, 42.86, 14.29, 9.76],
    ["Puyo", 4.76, 4.76, 100, 36.59],
    ["Salinas", 14.29, 14.29, 0, 100],
    ["Latacunga", 9.52, 33.33, 23.81, 9.76],
    ["Playas", 0, 0, 19.05, 75.61],
  ];

  // How much each of the four scores counts, in percent. "sales" is MarketLens's default.
  const presets = {
    sales: [40, 30, 20, 10],
    growth: [20, 20, 50, 10],
    equal: [25, 25, 25, 25],
  };

  const ranking = document.getElementById("ranking");
  const answer = document.getElementById("answer");
  const weightsText = document.getElementById("weights");
  const buttons = document.querySelectorAll("[data-weights]");

  // One row per city. CSS moves each row to its place using --rank.
  const rows = cities.map(([name]) => {
    const row = document.createElement("li");
    row.innerHTML = "<span></span><i></i><b></b>";
    row.firstChild.textContent = name;
    ranking.append(row);
    return row;
  });

  function rankCities(preset) {
    const weights = presets[preset];

    const ranked = cities
      .map(([name, ...scores], index) => ({
        name,
        index,
        total: scores.reduce((sum, score, i) => sum + (score * weights[i]) / 100, 0),
      }))
      .sort((a, b) => b.total - a.total);

    ranked.forEach((city, rank) => {
      const row = rows[city.index];
      row.style.setProperty("--rank", rank);
      row.style.setProperty("--score", city.total);
      row.classList.toggle("first", rank === 0);
      row.lastChild.textContent = Math.round(city.total);
    });

    const [sales, transactions, growth, range] = weights;
    answer.textContent = `Look at ${ranked[0].name} first`;
    weightsText.textContent = `Sales ${sales}%, transactions ${transactions}%, growth ${growth}%, range ${range}%`;
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.weights === preset));
  }

  buttons.forEach((b) => b.addEventListener("click", () => rankCities(b.dataset.weights)));
  rankCities("sales");

  // ---------- Copy email ----------

  const copy = document.getElementById("copy");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("email").textContent);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Couldn't copy";
    }
    setTimeout(() => (copy.textContent = "Copy email"), 2000);
  });
}

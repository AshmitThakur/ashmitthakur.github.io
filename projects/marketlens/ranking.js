{
  // Each city's score out of 100 for sales, purchases, growth and range.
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

  const names = ["Sales", "Purchases", "Growth", "Range"];
  const sliders = names.map((_, i) => document.getElementById(`w${i}`));
  const shares = names.map((_, i) => document.getElementById(`p${i}`));
  const buttons = [...document.querySelectorAll("[data-weights]")];
  const list = document.getElementById("all");

  const rows = cities.map(([name]) => {
    const row = document.createElement("li");
    row.innerHTML = "<span></span><i></i><b></b>";
    row.firstChild.textContent = name;
    return row;
  });

  function rank() {
    // The four sliders always add up to 100%, whatever you set them to.
    const set = sliders.map((s) => Number(s.value));
    const sum = set.reduce((a, b) => a + b, 0);
    const weights = set.map((w) => (sum ? w / sum : 1 / 4));
    weights.forEach((w, i) => (shares[i].textContent = `${Math.round(w * 100)}%`));

    const ranked = cities
      .map(([name, ...scores], index) => ({ name, row: rows[index], total: scores.reduce((t, score, i) => t + score * weights[i], 0) }))
      .sort((a, b) => b.total - a.total);

    ranked.forEach(({ row, total }, place) => {
      row.style.setProperty("--rank", place);
      row.style.setProperty("--score", total);
      row.classList.toggle("first", place === 0);
      row.lastChild.textContent = Math.round(total);
    });

    const [best, second] = ranked;
    const gap = Math.round(best.total) - Math.round(second.total);
    document.getElementById("winner").textContent = `${best.name} comes first`;
    document.getElementById("margin").textContent =
      `${Math.round(best.total)} out of 100, ` + (gap ? `${gap} ${gap === 1 ? "point" : "points"} ahead of ${second.name}` : `just ahead of ${second.name}`);
    buttons.forEach((b) => b.setAttribute("aria-pressed", b.dataset.weights === set.join()));
    return ranked;
  }

  // Screen readers follow the order in the page, so sort the rows for real once they stop moving.
  let timer;
  const sort = (ranked) => ranked.forEach(({ row }) => list.append(row));
  const update = () => {
    const ranked = rank();
    clearTimeout(timer);
    timer = setTimeout(() => sort(ranked), 600);
  };

  sliders.forEach((s) => s.addEventListener("input", update));
  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      b.dataset.weights.split(",").forEach((w, i) => (sliders[i].value = w));
      update();
    }),
  );
  sort(rank());
}

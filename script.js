// The page works without this file, apart from three small things:
// the duck fight, the MarketLens mini ranking and the "Copy email" button.

{
  // ---------- The duck fight ----------

  // Three rounds from src/lib/fight.ts in the Fight Me repo.
  // Each reply is [what you say, what the duck says back, how good it was].
  const rounds = [
    {
      says: "First the bread. Next they’ll ban water.",
      trick: "The slippery slope",
      why: "There are about forty steps between bread and water, and it skipped all of them.",
      replies: [
        ["Water is quite hard to ban.", "That’s what they said about bread.", "weak"],
        ["How do we get from bread to water?", "Quickly. That’s what makes it scary.", "good"],
        ["Good idea. Water first, then the whole pond.", "THEY ADMITTED IT.", "bad"],
      ],
    },
    {
      says: "Oh, so you want ducks to STARVE?",
      trick: "The straw man",
      why: "You said no free bread. Nobody said starve.",
      replies: [
        ["I said no bread. You live in a salad.", "It’s a WET salad.", "good"],
        ["Yes. Every single duck.", "Screenshotted.", "bad"],
        ["Can we please not shout? People are looking.", "I’m not shouting. This is my face.", "weak"],
      ],
    },
    {
      says: "My cousin ate nothing but bread and he was HUGE.",
      trick: "One cousin",
      why: "Everybody has a cousin for everything. That’s not data, that’s a wedding.",
      replies: [
        ["My cousin never ate bread and he’s bigger.", "Cousin fight. Let’s go. Saturday.", "bad"],
        ["Is he OK?", "He’s bread now.", "weak"],
        ["One cousin isn’t a study.", "He was the size of several cousins.", "good"],
      ],
    },
  ];
  const verdicts = { good: "Good one.", weak: "Weak, but fine.", bad: "You helped the duck." };

  const duckSays = document.getElementById("duck-says");
  const replyBox = document.getElementById("replies");
  let round = 0;
  let wins = 0;

  function addButton(text, onClick, className = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.className = className;
    button.addEventListener("click", onClick);
    replyBox.append(button);
    return button;
  }

  function addText(tag, text) {
    const line = document.createElement(tag);
    line.textContent = text;
    replyBox.append(line);
  }

  function showRound() {
    duckSays.textContent = rounds[round].says;
    replyBox.replaceChildren();
    rounds[round].replies.forEach((reply) => addButton(reply[0], () => answer(reply)));
  }

  function answer([, duckReply, quality]) {
    const { trick, why } = rounds[round];
    if (quality === "good") wins++;
    duckSays.textContent = duckReply;
    replyBox.replaceChildren();
    addText("strong", verdicts[quality]);
    addText("p", `The duck’s trick: ${trick.toLowerCase()}. ${why}`);
    round++;
    const last = round === rounds.length;
    addButton(last ? "See who won" : "Next round", last ? showResult : showRound, "next").focus({ preventScroll: true });
  }

  function showResult() {
    duckSays.textContent = wins >= 2 ? "The duck has blocked you." : "You lost an argument to a duck.";
    replyBox.replaceChildren();
    addText("strong", `You won ${wins} of ${rounds.length} rounds.`);
    addText("p", wins >= 2 ? "Seven more animals are waiting in the full game." : "Nobody has to know.");
    addButton("Fight again", () => { round = wins = 0; showRound(); }, "next").focus({ preventScroll: true });
  }

  showRound();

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
  const headline = document.getElementById("answer");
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
    headline.textContent = `Look at ${ranked[0].name} first`;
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

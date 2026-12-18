// Скорость среднего читателя, слов в минуту.
const WORDS_PER_MINUTE = 120;

// Словом считаю то, где есть хотя бы одна буква или цифра:
// отдельно стоящее тире или запятая словом не считаются.
function countWords(text) {
  return text.split(/\s+/).filter(w => /[\p{L}\p{N}]/u.test(w)).length;
}

function transform(text) {
  const words = countWords(text);
  if (words === 0) return "В тексте нет слов";
  const minutes = Math.ceil(words / WORDS_PER_MINUTE);
  return `Слов: ${words}. Время чтения: ${minutes} мин.`;
}

document.getElementById("run").onclick = () => {
  const text = document.getElementById("input").value.trim();
  document.getElementById("result").textContent =
    text ? transform(text) : "Сначала введи текст";
};

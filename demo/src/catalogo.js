// Catálogo de ejemplo: lenguajes y frameworks que casi todo el curso conoce.
// Se congela para demostrar que ninguna función del demo lo modifica.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.Catalogo = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  const items = [
    'Angular', 'Bash', 'C', 'C#', 'C++', 'Dart', 'Django', 'Docker', 'Elixir',
    'Express', 'Flask', 'Flutter', 'Go', 'GraphQL', 'Haskell', 'Java',
    'JavaScript', 'Jenkins', 'Jest', 'Kafka', 'Kotlin', 'Kubernetes', 'Laravel',
    'Lua', 'MongoDB', 'MySQL', 'Next.js', 'Node.js', 'PHP', 'PostgreSQL',
    'Python', 'React', 'React Native', 'Redis', 'RxJS', 'Ruby', 'Rust', 'Scala',
    'Spring Boot', 'Svelte', 'Swift', 'TypeScript', 'Vue', 'Terraform',
  ];
  return Object.freeze(items);
});

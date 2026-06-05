(function() {
  function initSearch() {
    const input = document.getElementById('search-input');
    const dropdown = document.getElementById('search-dropdown');
    if (!input || !dropdown) return;

    let timeout;

    input.addEventListener('input', function() {
      const query = this.value.trim();
      clearTimeout(timeout);

      if (query.length < 2) {
        dropdown.classList.remove('search-dropdown--open');
        return;
      }

      timeout = setTimeout(async () => {
        dropdown.innerHTML = '<p class="search-dropdown__empty">Searching...</p>';
        dropdown.classList.add('search-dropdown--open');

        try {
          const response = await fetch(
            `/search/suggest.json?q=${encodeURIComponent(query)}&resources[type]=product&resources[limit]=5`
          );
          const data = await response.json();
          const products = data?.resources?.results?.products || [];
          renderResults(products, dropdown);
        } catch (err) {
          dropdown.innerHTML = '<p class="search-dropdown__empty">Something went wrong</p>';
        }
      }, 300);
    });

    document.addEventListener('click', function(e) {
      if (!input.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.remove('search-dropdown--open');
      }
    });

    input.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        dropdown.classList.remove('search-dropdown--open');
        input.blur();
      }
    });
  }

  function renderResults(products, container) {
  
    if (!products.length) {
    container.innerHTML = '<p class="search-dropdown__empty">No products found</p>';
    return;
  }
  container.innerHTML = products.map(product => {
    const imgUrl = product.featured_image
      ? (product.featured_image.url || product.featured_image)
      : null;
    return `
      <a href="${product.url}" class="search-dropdown__item">
        ${imgUrl
          ? `<img src="${imgUrl}" alt="${product.title}" class="search-dropdown__img">`
          : '<div class="search-dropdown__no-img"></div>'
        }
        <div class="search-dropdown__info">
          <span class="search-dropdown__title">${product.title}</span>
          <span class="search-dropdown__price">${formatMoney(product.price)}</span>
        </div>
      </a>
    `;
  }).join('');
}

function formatMoney(price) {
  if (!price) return '';
  var amount = parseFloat(price);
  if (amount > 1000) amount = amount / 100;
  return '$' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

  document.addEventListener('DOMContentLoaded', initSearch);
})();
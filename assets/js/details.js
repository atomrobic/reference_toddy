(function () {
  const shops = window.TODDY_DATA.shops;
  const params = new URLSearchParams(window.location.search);
  const id = Number(params.get("id"));
  const shell = document.getElementById("detailsShell");

  const shop = shops.find((s) => s.id === id);
  if (!shop) {
    shell.innerHTML = '<p class="empty-state">Shop not found. <a href="list.html">Go back to listing</a>.</p>';
    return;
  }

  const storageKey = `toddy-demo-reviews-${shop.id}`;
  const extraReviews = JSON.parse(localStorage.getItem(storageKey) || "[]");
  const reviews = [...extraReviews, ...shop.reviews];

  shell.innerHTML = `
    <div class="details-card">
      <span class="badge">${shop.district}</span>
      <h1>${shop.nameEnglish}</h1>
      <p class="malayalam hero-ml">${shop.nameMalayalam}</p>

      <div class="detail-block">
        <h3>Description</h3>
        <p>${shop.descriptionEnglish}</p>
        <p class="malayalam muted">${shop.descriptionMalayalam}</p>
      </div>

      <div class="detail-grid">
        <div>
          <h4>Address</h4>
          <p>${shop.address}</p>
        </div>
        <div>
          <h4>Contact</h4>
          <p>${shop.contact}</p>
        </div>
      </div>

      <div class="detail-block">
        <h3>Gallery</h3>
        <div class="gallery-grid">
          ${shop.images.map((img) => `<img src="${img}" alt="${shop.nameEnglish} image" />`).join("")}
        </div>
      </div>

      <div class="detail-block">
        <h3>Map</h3>
        <div class="map-wrap">
          <iframe title="${shop.nameEnglish} map" src="${mapUrl(shop.latitude, shop.longitude)}" loading="lazy"></iframe>
        </div>
      </div>
    </div>

    <div class="reviews-panel">
      <h2>Reviews</h2>
      <ul class="review-list" id="reviewList">${renderReviews(reviews)}</ul>

      <h3>Add a Review</h3>
      <form id="reviewForm" class="review-form">
        <input id="reviewUser" type="text" placeholder="Your name" required />
        <select id="reviewRating" required>
          <option value="">Choose rating</option>
          <option value="5">5</option>
          <option value="4">4</option>
          <option value="3">3</option>
          <option value="2">2</option>
          <option value="1">1</option>
        </select>
        <textarea id="reviewComment" rows="4" placeholder="Write your comment" required></textarea>
        <button type="submit">Submit Review</button>
      </form>
    </div>
  `;

  const reviewList = document.getElementById("reviewList");
  const reviewForm = document.getElementById("reviewForm");

  reviewForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const review = {
      userName: document.getElementById("reviewUser").value.trim(),
      rating: Number(document.getElementById("reviewRating").value),
      comment: document.getElementById("reviewComment").value.trim(),
      createdDate: new Date().toISOString().slice(0, 10)
    };

    if (!review.userName || !review.rating || !review.comment) return;

    extraReviews.unshift(review);
    localStorage.setItem(storageKey, JSON.stringify(extraReviews));
    reviewList.innerHTML = renderReviews([...extraReviews, ...shop.reviews]);
    reviewForm.reset();
  });

  function renderReviews(items) {
    if (!items.length) {
      return '<li class="review-item">No reviews yet. Be the first to review.</li>';
    }

    return items
      .map(
        (r) => `
          <li class="review-item">
            <div class="review-head"><strong>${escapeHtml(r.userName)}</strong><span>${r.rating}/5</span></div>
            <p>${escapeHtml(r.comment)}</p>
            <small>${new Date(r.createdDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</small>
          </li>
        `
      )
      .join("");
  }

  function mapUrl(lat, lng) {
    const delta = 0.01;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}&layer=mapnik&marker=${lat}%2C${lng}`;
  }

  function escapeHtml(value) {
    return value.replace(/[&<>'\"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[ch]));
  }
})();

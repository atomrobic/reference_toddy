(function () {
  const shops = window.TODDY_DATA.shops;
  const params = new URLSearchParams(window.location.search);
  const selectedDistrict = params.get("district") || "";

  const districtFilter = document.getElementById("districtFilter");
  const listGrid = document.getElementById("listGrid");
  const emptyState = document.getElementById("emptyState");
  const form = document.getElementById("filterForm");

  const modal = document.getElementById("reviewModal");
  const modalBackdrop = document.getElementById("modalBackdrop");
  const modalCloseBtn = document.getElementById("modalCloseBtn");
  const modalTabs = document.getElementById("modalTabs");
  const modalTabContent = document.getElementById("modalTabContent");
  const modalShopImage = document.getElementById("modalShopImage");
  const modalShopName = document.getElementById("modalShopName");
  const modalShopNameMl = document.getElementById("modalShopNameMl");
  const modalSummary = document.getElementById("modalSummary");

  const REVIEW_CATEGORIES = {
    1: {
      food: [
        { user: "Rahul", rating: 5, comment: "Karimeen fry was fresh and perfectly spiced." },
        { user: "Nisha", rating: 4, comment: "Duck roast was rich and very authentic." }
      ],
      toddy: [
        { user: "Akhil", rating: 4, comment: "Fresh toddy served chilled and clean." },
        { user: "Sneha", rating: 5, comment: "Taste felt natural and high quality." }
      ],
      hygiene: [
        { user: "Midhun", rating: 4, comment: "Tables were clean and glasses were washed well." }
      ],
      service: [
        { user: "Anu", rating: 5, comment: "Staff explained menu politely and served quickly." }
      ]
    },
    2: {
      food: [
        { user: "Jino", rating: 4, comment: "Seafood platter was great for sharing." }
      ],
      toddy: [
        { user: "Liya", rating: 4, comment: "Smooth toddy taste and good portion." }
      ],
      hygiene: [
        { user: "Tony", rating: 3, comment: "Overall good, wash area can improve." }
      ],
      service: [
        { user: "Meera", rating: 5, comment: "Very welcoming team and fast checkout." }
      ]
    }
  };

  let activeShop = null;
  let activeTab = "overview";

  const districts = [...new Set(shops.map((s) => s.district))].sort();
  districtFilter.innerHTML = '<option value="">All districts</option>' + districts.map((d) => `<option value="${d}">${d}</option>`).join("");
  districtFilter.value = selectedDistrict;

  render(selectedDistrict);

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    const district = districtFilter.value;
    const url = district ? `list.html?district=${encodeURIComponent(district)}` : "list.html";
    window.location.href = url;
  });

  listGrid.addEventListener("click", function (event) {
    const button = event.target.closest(".open-review-modal");
    if (!button) return;

    const shopId = Number(button.dataset.shopId);
    const shop = shops.find((s) => s.id === shopId);
    if (!shop) return;

    openModal(shop);
  });

  modalTabs.addEventListener("click", function (event) {
    const tabButton = event.target.closest(".modal-tab");
    if (!tabButton || !activeShop) return;

    activeTab = tabButton.dataset.tab;
    updateActiveTab();
    renderModalTabContent();
  });

  modalBackdrop.addEventListener("click", closeModal);
  modalCloseBtn.addEventListener("click", closeModal);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !modal.classList.contains("hidden")) {
      closeModal();
    }
  });

  function render(district) {
    const items = district ? shops.filter((s) => s.district === district) : shops;

    if (!items.length) {
      listGrid.innerHTML = "";
      emptyState.classList.remove("hidden");
      return;
    }

    emptyState.classList.add("hidden");
    listGrid.innerHTML = items.map(renderCard).join("");
  }

  function renderCard(shop) {
    const avg = averageRating(shop.reviews);
    const rounded = Math.round(avg);
    return `
      <article class="listing-card">
        <img src="${shop.images[0]}" alt="${shop.nameEnglish}" />
        <div class="listing-body">
          <div class="card-head">
            <h3>${shop.nameEnglish}</h3>
            <span class="badge">${shop.district}</span>
          </div>
          <p class="malayalam muted">${shop.nameMalayalam}</p>
          <p class="muted"><span class="icon">📍</span>${shop.address}</p>
          <p class="rating-row">
            ${avg ? `<span class="stars">${[1, 2, 3, 4, 5].map((i) => (i <= rounded ? "★" : "☆")).join("")}</span><span>${avg.toFixed(1)}</span>` : "No ratings yet"}
          </p>
          <div class="card-actions">
            <a class="btn-fill" href="details.html?id=${shop.id}">View Details</a>
            <button type="button" class="btn-outline open-review-modal" data-shop-id="${shop.id}">View User Reviews</button>
          </div>
        </div>
      </article>
    `;
  }

  function openModal(shop) {
    activeShop = shop;
    activeTab = "overview";

    modalShopImage.src = shop.images[0];
    modalShopImage.alt = shop.nameEnglish;
    modalShopName.textContent = shop.nameEnglish;
    modalShopNameMl.textContent = shop.nameMalayalam;

    const allReviews = getAllCategoryReviews(shop);
    const avg = averageRating(allReviews);
    modalSummary.innerHTML = avg
      ? `<span class="stars">${[1, 2, 3, 4, 5].map((i) => (i <= Math.round(avg) ? "★" : "☆")).join("")}</span><span>${avg.toFixed(1)} (${allReviews.length} reviews)</span>`
      : "No category reviews yet";

    updateActiveTab();
    renderModalTabContent();
    modal.classList.remove("hidden");
    document.body.classList.add("modal-open");
  }

  function closeModal() {
    modal.classList.add("hidden");
    document.body.classList.remove("modal-open");
  }

  function updateActiveTab() {
    modalTabs.querySelectorAll(".modal-tab").forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.tab === activeTab);
    });
  }

  function renderModalTabContent() {
    const categories = getCategoryData(activeShop);

    if (activeTab === "overview") {
      const cards = ["food", "toddy", "hygiene", "service"].map((key) => {
        const reviews = categories[key];
        const avg = averageRating(reviews);
        return `
          <article class="overview-card">
            <h4>${capitalize(key)}</h4>
            <p>${avg ? `${avg.toFixed(1)} / 5` : "No ratings"}</p>
            <small>${reviews.length} review(s)</small>
          </article>
        `;
      }).join("");

      modalTabContent.innerHTML = `<div class="overview-grid">${cards}</div>`;
      return;
    }

    const selectedReviews = categories[activeTab] || [];
    if (!selectedReviews.length) {
      modalTabContent.innerHTML = `<p class="empty-state">No reviews in ${capitalize(activeTab)} yet.</p>`;
      return;
    }

    modalTabContent.innerHTML = `
      <ul class="review-list">
        ${selectedReviews.map((review) => `
          <li class="review-item">
            <div class="review-head"><strong>${review.user}</strong><span>${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)}</span></div>
            <p>${review.comment}</p>
          </li>
        `).join("")}
      </ul>
    `;
  }

  function getCategoryData(shop) {
    const fallback = {
      food: [{ user: "Guest", rating: 4, comment: "Good local dishes and fair portions." }],
      toddy: [{ user: "Guest", rating: 4, comment: "Fresh toddy with balanced flavor." }],
      hygiene: [{ user: "Guest", rating: 3, comment: "Average hygiene, can improve during peak hours." }],
      service: [{ user: "Guest", rating: 4, comment: "Friendly staff and decent wait time." }]
    };

    return REVIEW_CATEGORIES[shop.id] || fallback;
  }

  function getAllCategoryReviews(shop) {
    const categories = getCategoryData(shop);
    return [...categories.food, ...categories.toddy, ...categories.hygiene, ...categories.service];
  }

  function averageRating(reviews) {
    if (!reviews.length) return 0;
    return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
  }

  function capitalize(value) {
    return value.charAt(0).toUpperCase() + value.slice(1);
  }
})();

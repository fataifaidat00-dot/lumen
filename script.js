'use strict';

/* ---------- Data: [local path or Unsplash photo ID, category, title, description, alt text] ---------- */
const photos = [
  ['images/forest-window.jpg', 'nature', 'Window of sky', 'Treetops framing a pale morning sky.', 'Sky seen through a ring of green treetops'],
  ['images/red-sun.jpg', 'nature', 'Red sun', 'The sun sinking behind distant hills.', 'Red sunset over water behind silhouetted leaves'],
  ['images/amber-trunks.jpg', 'nature', 'Amber trunks', 'Dark trunks rising into orange leaves.', 'Tall black trunks under an orange canopy'],
  ['images/golden-shore.jpg', 'nature', 'Golden shore', 'Rays spilling over the ridge at dusk.', 'Sunset over mountains and rippling water'],
  ['images/colour-lattice.jpg', 'nature', 'Colour lattice', 'Branches drawn across a bright blue sky.', 'Autumn branches against a blue sky'],
  ['images/blue-canopy.jpg', 'nature', 'Summer blue', 'Fresh leaves and drifting clouds.', 'Green treetops against a vivid blue sky'],
  ['images/through-branches.jpg', 'nature', 'Through the branches', 'A small sun caught in fine twigs.', 'Sunset behind hanging bare branches by a lake'],
  ['images/autumn-crown.jpg', 'nature', 'Autumn crown', 'Looking up into a blaze of leaves.', 'Orange and yellow maple leaves seen from below'],
  ['images/evening-trees.jpg', 'nature', 'Evening trees', 'Low light warming the highest leaves.', 'Tall trees lit by evening sun against blue sky'],
  ['images/gilded-theatre.jpg', 'architecture', 'Gilded theatre', 'Carved balconies glowing in warm light.', 'Ornate baroque theatre interior'],
  ['images/marble-columns.jpg', 'architecture', 'Marble columns', 'Fluted stone reaching to a carved ceiling.', 'Tall marble columns seen from below'],
  ['images/curved-towers.jpg', 'architecture', 'Curved towers', 'Black and white waves of glass and steel.', 'Curving towers framing a white sky'],
  ['images/rose-hydrangea.jpg', 'flowers', 'Blush bouquet', 'Roses and hydrangeas in soft pink.', 'Pink and white roses and hydrangeas'],
  ['images/pale-hydrangea.jpg', 'flowers', 'Pale hydrangea', 'Clusters of petals touched with pink.', 'Pale pink hydrangea blooms'],
  ['images/blossom-sky.jpg', 'flowers', 'Spring blossom', 'Pink blooms against a quiet grey sky.', 'Pink blossom branches against the sky'],
  ['images/pastel-mix.jpg', 'flowers', 'Pastel mix', 'Pink, blue and lilac side by side.', 'Pastel flowers with cotton bolls'],
  ['images/falling-roses.jpg', 'flowers', 'Falling roses', 'Blooms drifting across a blue sky.', 'Peach and pink roses in mid air'],
  ['images/floating-peonies.jpg', 'flowers', 'Floating peonies', 'A bouquet suspended among clouds.', 'Bouquet of peonies against a blue sky'],
  ['images/violet-pink.jpg', 'flowers', 'Violet and rose', 'A dense arrangement of rich colour.', 'Pink roses with purple flowers'],
  ['images/flower-wall.jpg', 'flowers', 'Flower wall', 'A riot of colour from edge to edge.', 'Wall covered in colourful flowers'],
  ['images/all-purple.jpg', 'flowers', 'Purple study', 'Many blooms in a single hue.', 'Collage of purple flowers']
].map(([id, category, title, text, alt]) => ({ id, category, title, text, alt }));

const url = (id, width) => id.startsWith('images/') || id.startsWith('data:') ? id : `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

/* Shown if a remote image cannot load */
const fallback = 'data:image/svg+xml,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><rect width="100%" height="100%" fill="#4d5a73"/><text x="50%" y="45%" fill="#fff" font-size="40" font-family="sans-serif" text-anchor="middle">Image unavailable</text></svg>');

const $ = (selector) => document.querySelector(selector);
const grid = $('#grid');
const lightbox = $('#lightbox');
const lbImage = $('#lb-image');

let visible = photos.map((_, i) => i); // indexes matching the current filter
let position = 0;                      // place within "visible"

/* ---------- Build the grid ---------- */
const items = photos.map((photo, index) => {
  const li = document.createElement('li');
  li.innerHTML = `
    <button type="button" class="card ${photo.category}">
      <img alt="${photo.alt}" loading="lazy">
      <span class="overlay"><em>${photo.category}</em><strong>${photo.title}</strong><span>${photo.text}</span></span>
    </button>`;
  const card = li.firstElementChild;
  const img = card.querySelector('img');

  img.addEventListener('load', () => card.classList.add('loaded'));
  img.addEventListener('error', () => { img.src = fallback; }, { once: true });
  img.src = url(photo.id, 600);

  card.addEventListener('click', () => openLightbox(index));
  grid.append(li);
  return li;
});

/* ---------- Filtering ---------- */
const filterButtons = document.querySelectorAll('[data-filter]');

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    filterButtons.forEach((b) => b.setAttribute('aria-pressed', b === button));

    grid.classList.toggle('mosaic', filter === 'all'); // large tiles only in the full view
    visible = [];
    photos.forEach((photo, i) => {
      const match = filter === 'all' || photo.category === filter;
      items[i].hidden = !match;
      if (match) visible.push(i);
    });
    $('#status').textContent = `${visible.length} images shown`;
  });
});

/* ---------- Lightbox ---------- */
function show(newPosition) {
  // Wrap around at both ends
  position = (newPosition + visible.length) % visible.length;
  const photo = photos[visible[position]];

  lbImage.onerror = () => { lbImage.onerror = null; lbImage.src = fallback; };
  lbImage.src = url(photo.id, 1600);
  lbImage.alt = photo.alt;
  $('#lb-title').textContent = photo.title;
  $('#lb-text').textContent = photo.text;
  $('#lb-count').textContent = `${position + 1} of ${visible.length}`;
}

function openLightbox(index) {
  show(visible.indexOf(index));
  lightbox.showModal(); // traps focus and makes the page behind inert
}

function closeLightbox() {
  if (!lightbox.open || lightbox.classList.contains('closing')) return;
  lightbox.classList.add('closing');

  // Wait for the closing animation before removing the dialog
  setTimeout(() => {
    lightbox.classList.remove('closing');
    lightbox.close();
    items[visible[position]].firstElementChild.focus();
  }, 250);
}

$('.close').addEventListener('click', closeLightbox);
$('.prev').addEventListener('click', () => show(position - 1));
$('.next').addEventListener('click', () => show(position + 1));

// Clicking the dark backdrop also closes
lightbox.addEventListener('click', (event) => {
  if (event.target === lightbox) closeLightbox();
});
lightbox.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeLightbox();
});

/* ---------- Keyboard controls ---------- */
document.addEventListener('keydown', (event) => {
  if (!lightbox.open) return;
  const actions = {
    ArrowLeft: () => show(position - 1),
    ArrowRight: () => show(position + 1),
    Escape: closeLightbox
  };
  if (actions[event.key]) {
    event.preventDefault();
    actions[event.key]();
  }
});

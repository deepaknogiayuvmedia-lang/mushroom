const instagram = 'https://www.instagram.com';

export async function renderApprovedPosts() {
  const gallery = document.querySelector('#instagram-posts');
  try {
    const response = await fetch('data/instagram-posts.json');
    if (!response.ok) return;
    const { posts } = await response.json();
    for (const { approved, image, alt, caption, url } of posts) {
      if (approved !== true) continue;
      if (typeof image !== 'string' || !/^assets\/images\/farm\/[\w.-]+$/i.test(image)) continue;
      if (typeof url !== 'string' || !url.startsWith(instagram + '/')) continue;
      const link = document.createElement('a');
      link.href = url;
      const photo = document.createElement('img');
      photo.src = image;
      photo.alt = alt || '';
      photo.loading = 'lazy';
      const text = document.createElement('span');
      text.textContent = caption || 'View on Instagram';
      link.append(photo, text);
      gallery.append(link);
    }
    if (gallery.childElementCount) {
      document.querySelector('.diary-photo').hidden = true;
      gallery.hidden = false;
    }
  } catch {
    // The editorial illustration and profile link are available without the gallery.
  }
}

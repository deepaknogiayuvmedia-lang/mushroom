function element(tag, text) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  return node;
}
function approvedPostUrl(raw) {
  try {
    const url = new URL(raw);
    if (url.protocol === 'https:' && ['www.instagram.com','instagram.com'].includes(url.hostname) &&
        /^\/(?:p|reel)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) return url;
  } catch {}
  return null;
}
function localAsset(path) {
  return typeof path === 'string' && /^assets\/(?:images|videos)\/[A-Za-z0-9/_-]+\.(webp|avif|jpg|jpeg|png|mp4|webm)$/i.test(path) ? path : null;
}
export function renderInstagram(data) {
  const grid = element('div');
  grid.className = 'diary-grid';
  for (const post of data.posts) {
    if (post.approved !== true) continue;
    const url = approvedPostUrl(post.url);
    if (!url) continue;
    const card = element('article');
    card.className = 'diary-post';
    const videoSource = localAsset(post.video);
    const imageSource = localAsset(post.image);
    if (videoSource) {
      const video = element('video');
      video.controls = true;
      video.playsInline = true;
      video.preload = 'none';
      video.src = videoSource;
      if (imageSource) video.poster = imageSource;
      card.append(video);
    } else if (imageSource) {
      const image = element('img');
      image.loading = 'lazy';
      image.src = imageSource;
      image.alt = post.alt || '';
      card.append(image);
    }
    card.append(element('h3', post.category), element('p', post.caption));
    const link = element('a', 'View on Instagram');
    link.href = url.href;
    link.className = 'text-link';
    link.target = '_blank';
    link.rel = 'noopener';
    card.append(link);
    if (post.embed && !videoSource) {
      const details = element('details');
      details.append(element('summary','Load Instagram embed'));
      details.addEventListener('toggle', () => {
        if (!details.open || details.querySelector('iframe')) return;
        const frame = element('iframe');
        frame.title = 'Instagram ' + (post.category || 'post');
        frame.src = new URL(url.pathname.replace(/\/$/,'') + '/embed/', url.origin).href;
        frame.loading = 'lazy';
        frame.allow = 'encrypted-media; fullscreen';
        details.append(frame);
      });
      card.append(details);
    }
    grid.append(card);
  }
  if (grid.childElementCount) document.querySelector('#instagram-posts').replaceChildren(grid);
}

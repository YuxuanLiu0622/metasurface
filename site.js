'use strict';

const movie = document.querySelector('#trailer video');

function showPlaybackError() {
  document.querySelector('.playback-error').hidden = false;
}
movie.addEventListener('error', showPlaybackError);
if (movie.error) showPlaybackError();

// Only the outermost 1% contributes light. The two sides never share pixels.
function setupSideLight() {
  const panels = [...document.querySelectorAll('.spill canvas')].map(c => c.getContext('2d'));
  if (!panels.length || panels.some(ctx => !ctx)) return;
  const {width, height} = panels[0].canvas;
  const strip = document.createElement('canvas');
  strip.width = panels.length;
  strip.height = height;
  const sample = strip.getContext('2d', {willReadFrequently:true});
  if (!sample) return;
  sample.imageSmoothingQuality = 'medium';
  const output = sample.createImageData(width, height);

  // Increase the blur with distance from the frame, keeping the inner edge sharp.
  const kernels = Array.from({length:width}, (_, x) => {
    const sigma = .65 + 16 * x / (width - 1);
    return Float32Array.from({length:Math.ceil(3*sigma)+1}, (_, d) => Math.exp(-.5*(d/sigma)**2));
  });

  const portrait = matchMedia('(max-aspect-ratio: 1/1)');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const poster = new Image();
  let visible = true;

  function paint(source) {
    const w = source.videoWidth || source.naturalWidth;
    const h = source.videoHeight || source.naturalHeight;
    if (!w || !h) return;
    const band = Math.round(w * .01);
    sample.drawImage(source, 0, 0, band, h, 0, 0, 1, height);
    sample.drawImage(source, w-band, 0, band, h, 1, 0, 1, height);
    const edges = sample.getImageData(0, 0, strip.width, height).data;
    panels.forEach((ctx, side) => {
      kernels.forEach((weights, x) => {
        const radius = weights.length - 1;
        for (let y = 0; y < height; y++) {
          let r = 0, g = 0, b = 0, sum = 0;
          const end = Math.min(height - 1, y + radius);
          for (let row = Math.max(0, y - radius); row <= end; row++) {
            const weight = weights[Math.abs(row - y)];
            const i = 4 * (row * strip.width + side);
            r += edges[i] * weight;
            g += edges[i + 1] * weight;
            b += edges[i + 2] * weight;
            sum += weight;
          }
          const pixel = 4 * (y * width + x);
          output.data[pixel] = r / sum;
          output.data[pixel+1] = g / sum;
          output.data[pixel+2] = b / sum;
          output.data[pixel+3] = 255;
        }
      });
      ctx.putImageData(output, 0, 0);
    });
  }

  let frameId;
  function update() {
    if (!visible || portrait.matches || document.hidden || document.fullscreenElement) return;
    if (reducedMotion.matches || movie.readyState < 2) {
      paint(poster);
      return;
    }
    paint(movie);
    if (!movie.paused && frameId === undefined && movie.requestVideoFrameCallback) {
      frameId = movie.requestVideoFrameCallback(() => {
        frameId = undefined;
        update();
      });
    }
  }

  poster.onload = update;
  poster.src = movie.poster;
  if (!movie.requestVideoFrameCallback) movie.addEventListener('timeupdate', update);
  for (const event of ['loadeddata', 'playing', 'seeked', 'pause']) movie.addEventListener(event, update);
  for (const query of [portrait, reducedMotion]) query.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);
  document.addEventListener('fullscreenchange', update);
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(movie);
  }
  update();
}

setupSideLight();

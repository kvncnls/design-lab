(() => {
  'use strict';

  const host = document.querySelector('#feedback-host');
  const preview = document.querySelector('#capture-pair');
  const review = window.DesignLab.feedback(host, {
    title: 'Spatial feedback',
    supportedThemes: ['light'],
    preview,
    items: [
      {id: 'before-card', label: 'Before card', target: document.querySelector('#before-card')},
      {id: 'after-card', label: 'After card', target: document.querySelector('#after-card')}
    ],
    context: {
      revision: 'r17',
      device: 'Local browser at opening',
      viewport: {width: innerWidth, height: innerHeight, dpr: devicePixelRatio},
      theme: 'light',
      locale: 'en-CA',
      fixtures: ['local route fixture', 'static before and after samples']
    },
    onChange: ({comments}) => {
      document.title = `${comments.length} review note${comments.length === 1 ? '' : 's'} · Feedback study`;
    }
  });

  review.add({
    id: 'note-footer',
    itemId: 'after-card',
    elementId: 'after-status',
    location: {x: 0.82, y: 0.9},
    comment: 'Keep the ready state visible after the route finishes loading.',
    state: {loading: false, route: 'north-loop'},
    settings: {density: 'comfortable'},
    revision: 'r17',
    evidence: {status: 'observed', note: 'Visible in this local example.'}
  });

  review.add({
    id: 'note-recovery',
    itemId: 'before-card',
    location: {x: 0.8, y: 0.22},
    comment: 'Retry behavior still needs a live check before this comparison is complete.',
    state: {route: 'north-loop'},
    settings: {fixture: 'loaded route'},
    revision: 'r17',
    evidence: {status: 'unverified', note: 'Recovery needs an interactive fixture.'}
  });

  window.feedbackStudy = review;
  window.addEventListener('pagehide', event => { if (!event.persisted) review.destroy(); });
})();

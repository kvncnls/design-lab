(function (root) {
  'use strict'

  var documentRef = root.document
  var host = documentRef.getElementById('component-canvas')
  var controlsHost = documentRef.getElementById('view-controls')
  var methodButton = documentRef.getElementById('open-method')
  var methodDialog = documentRef.getElementById('method-dialog')
  var detailsDialog = documentRef.getElementById('details-dialog')
  var detailsTone = documentRef.getElementById('details-tone')

  var fixture = {
    title: 'Team update ready',
    copy: 'The latest notes are ready for a quick review before the next handoff.',
    action: 'View details'
  }

  var tones = {
    neutral: {
      label: 'Neutral',
      mark: '•',
      note: 'A calm baseline for routine updates'
    },
    positive: {
      label: 'Positive',
      mark: '•',
      note: 'A clear signal for completed work'
    },
    caution: {
      label: 'Caution',
      mark: '•',
      note: 'A measured signal for attention'
    },
    negative: {
      label: 'Negative',
      mark: '•',
      note: 'A strong signal for a problem'
    }
  }

  function makeElement(tag, className, text) {
    var element = documentRef.createElement(tag)
    if (className) element.className = className
    if (text !== undefined) element.textContent = text
    return element
  }

  function setDetails(tone, trigger) {
    var data = tones[tone]
    detailsTone.textContent = data.label + ' tone'
    documentRef.getElementById('details-copy').textContent = data.note + '. This local dialog is opened by the component so its return path can be checked without leaving the study.'
    if (typeof detailsDialog.showModal === 'function') {
      detailsDialog.showModal()
      detailsDialog.addEventListener('close', function restoreFocus() {
        detailsDialog.removeEventListener('close', restoreFocus)
        if (trigger && typeof trigger.focus === 'function') trigger.focus()
      })
    } else {
      detailsDialog.setAttribute('open', '')
    }
  }

  function createNotice(tone) {
    var data = tones[tone]
    var card = makeElement('article', 'sample-card sample-card--' + tone)
    card.dataset.tone = tone
    card.setAttribute('aria-label', data.label + ' tone notice')

    var top = makeElement('div', 'sample-card__top')
    var marker = makeElement('span', 'sample-card__marker', data.mark)
    marker.setAttribute('aria-hidden', 'true')
    top.appendChild(marker)
    top.appendChild(makeElement('span', 'sample-card__variant', data.label + ' tone'))
    card.appendChild(top)

    var heading = makeElement('h3', 'sample-card__title', fixture.title)
    card.appendChild(heading)
    card.appendChild(makeElement('p', 'sample-card__copy', fixture.copy))

    var footer = makeElement('div', 'sample-card__footer')
    var select = makeElement('button', 'sample-card__select', 'Select')
    select.type = 'button'
    select.setAttribute('aria-pressed', 'false')
    var details = makeElement('button', 'sample-card__details', fixture.action)
    details.type = 'button'
    footer.appendChild(select)
    footer.appendChild(details)
    card.appendChild(footer)

    select.addEventListener('click', function () {
      var selected = select.getAttribute('aria-pressed') !== 'true'
      select.setAttribute('aria-pressed', String(selected))
      card.classList.toggle('is-selected', selected)
    })

    details.addEventListener('click', function () {
      setDetails(tone, details)
    })

    return card
  }

  if (methodButton && methodDialog) {
    methodButton.addEventListener('click', function () {
      if (typeof methodDialog.showModal === 'function') methodDialog.showModal()
      else methodDialog.setAttribute('open', '')
    })
  }

  var items = Object.keys(tones).map(function (tone) {
    var everyday = tone === 'neutral' || tone === 'positive'
    return {
      id: tone + '-tone',
      name: tones[tone].label + (tone === 'neutral' ? ' baseline' : ' tone'),
      group: everyday ? 'Everyday states' : 'Attention states',
      width: 300,
      height: 230,
      element: createNotice(tone)
    }
  })

  if (!host || !controlsHost || !root.DesignLab || typeof root.DesignLab.canvas !== 'function' || typeof root.DesignLab.controls !== 'function') {
    return
  }

  var board = root.DesignLab.canvas(host, {
    id: 'sample-components',
    mode: 'components',
    items: items
  })
  var controls = root.DesignLab.controls(controlsHost, {
    title: 'Design Lab',
    placement: 'floating',
    canvas: board,
    shortcut: 'Shift+H'
  })
  root.addEventListener('pagehide', function (event) {
    if (!event.persisted) {
      controls.destroy()
      board.destroy()
    }
  })
})(window)

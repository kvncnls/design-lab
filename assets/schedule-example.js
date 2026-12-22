(() => {
  'use strict'

  const records = new WeakMap()

  const dates = [
    { id: 'fri-16', short: 'Fri', date: '16 May', label: 'Friday 16 May' },
    { id: 'sat-17', short: 'Sat', date: '17 May', label: 'Saturday 17 May' },
    { id: 'sun-18', short: 'Sun', date: '18 May', label: 'Sunday 18 May' }
  ]

  const rooms = [
    { id: 'studio-a', name: 'Studio A' },
    { id: 'dock-hall', name: 'Dock Hall' },
    { id: 'press-room', name: 'Press Room' },
    { id: 'lighthouse', name: 'Lighthouse' }
  ]

  const sessions = [
    {
      id: 'two-inks',
      day: 'fri-16',
      start: '10:00',
      duration: '45 min',
      room: 'studio-a',
      title: 'Print a Poster With Two Inks',
      tags: ['make', 'think'],
      seats: '18 seats open',
      blurb: 'Mix two inks, cut a stencil and pull a print to take home.'
    },
    {
      id: 'public-space',
      day: 'fri-16',
      start: '11:30',
      duration: '60 min',
      room: 'dock-hall',
      title: 'Who Gets a Say When a Neighborhood Changes? Designing Public Space Together',
      tags: ['think', 'meet'],
      seats: '4 seats open',
      blurb: 'Join a designer and a local resident to redraw a contested street.'
    },
    {
      id: 'lettering',
      day: 'sat-17',
      start: '10:15',
      duration: '45 min',
      room: 'press-room',
      title: 'Lettering on the Waterfront',
      tags: ['make', 'recharge'],
      seats: '22 seats open',
      blurb: 'Take a sketchbook walk to record the painted signs of North Pier.'
    },
    {
      id: 'listening-station',
      day: 'sat-17',
      start: '14:00',
      duration: '60 min',
      room: 'studio-a',
      title: 'Build a Listening Station',
      tags: ['think', 'make'],
      seats: '9 seats open',
      blurb: 'Build a small radio receiver and tune in to field recordings from the harbor.'
    },
    {
      id: 'waterfront',
      day: 'sun-18',
      start: '11:00',
      duration: '50 min',
      room: 'lighthouse',
      title: 'Who Owns the Waterfront?',
      tags: ['meet', 'think'],
      seats: '8 seats open',
      blurb: 'Meet local planners and artists working on access to the shoreline.'
    },
    {
      id: 'night-notes-live',
      day: 'sun-18',
      start: '15:00',
      duration: '75 min',
      room: 'dock-hall',
      title: 'Night Notes Live',
      tags: ['meet', 'recharge'],
      seats: '42 seats open',
      blurb: 'Spend the final hour with a live score for a short film about the pier.'
    }
  ]

  const concepts = [
    {
      id: 'browse-the-day',
      name: 'Browse the program',
      gain: 'Start with a day or a familiar room.',
      cost: 'It takes longer to compare sessions across different days or rooms.',
      executions: [
        {
          id: 'browse-dayline',
          name: 'By time',
          gain: 'Scan one day in chronological order.',
          cost: 'Sessions on other days are hidden.'
        },
        {
          id: 'browse-rooms',
          name: 'Rooms first',
          gain: 'See what happens in one room all weekend.',
          cost: 'A room choice can hide a good session elsewhere.'
        }
      ]
    },
    {
      id: 'follow-your-curiosity',
      name: 'Follow your curiosity',
      gain: 'Start with an interest and get a recommendation.',
      cost: 'Visitors have to answer a question before they see a session.',
      executions: [
        {
          id: 'curiosity-route',
          name: 'One recommendation',
          gain: 'Ask what visitors enjoy and suggest one session.',
          cost: 'Comparing suggestions takes extra steps.'
        },
        {
          id: 'curiosity-mood',
          name: 'Shortlist',
          gain: 'Compare sessions by what visitors want to take home.',
          cost: 'Sessions can fit more than one category.'
        }
      ]
    }
  ]

  const fields = [
    { key: 'rowPadding', label: 'Row padding', min: 8, max: 20, step: 1, value: 12, unit: 'px' },
    { key: 'titleSize', label: 'Title size', min: 24, max: 38, step: 1, value: 31, unit: 'px' }
  ]

  const interestLabels = {
    make: 'Make something',
    think: 'Think differently',
    meet: 'Meet people',
    recharge: 'Take a breath'
  }

  const takeawayLabels = {
    make: 'A new skill',
    think: 'A new question',
    meet: 'A new connection',
    recharge: 'A moment of calm'
  }

  function element(tag, className, text) {
    const node = document.createElement(tag)
    if (className) node.className = className
    if (text !== undefined) node.textContent = text
    return node
  }

  function actionButton(className, text, action, value) {
    const node = element('button', className, text)
    node.type = 'button'
    node.dataset.scheduleAction = action
    if (value !== undefined) node.dataset.scheduleValue = value
    return node
  }

  function makeRecord(execution) {
    const modes = {
      'browse-dayline': 'timeline', 'browse-rooms': 'rooms',
      'curiosity-route': 'quiz', 'curiosity-mood': 'board'
    }
    const record = {execution, mode: modes[execution]}
    resetRecord(record)
    return record
  }

  const getSession = id => sessions.find(session => session.id === id)
  const getDate = id => dates.find(date => date.id === id)
  const getRoom = id => rooms.find(room => room.id === id)
  const roomName = id => getRoom(id).name
  const sessionsFor = ({day, room, tag}) => sessions.filter(session =>
    (!day || session.day === day) && (!room || session.room === room) && (!tag || session.tags.includes(tag)))

  function makeDateButtons(record) {
    const group = element('div', 'schedule-choice-group')
    const options = element('div', 'schedule-options')
    dates.forEach(function (date) {
      const item = actionButton('schedule-chip', date.short + ' ' + date.date, 'date', date.id)
      item.setAttribute('aria-pressed', String(record.day === date.id))
      if (record.day === date.id) item.classList.add('is-active')
      options.appendChild(item)
    })
    group.appendChild(options)
    return group
  }

  function makeEvent(session, record, options) {
    const compact = options && options.compact
    const recommendation = options && options.recommendation
    const card = element('article', 'schedule-event' + (compact ? ' is-compact' : '') + (recommendation ? ' is-recommendation' : ''))
    if (session.id === record.selected) card.classList.add('is-selected')

    const time = element('div', 'schedule-event__time')
    time.appendChild(element('strong', '', session.start))
    time.appendChild(element('span', '', session.duration))
    card.appendChild(time)

    const main = element('div', 'schedule-event__main')
    main.appendChild(element('h3', '', session.title))
    if (recommendation) main.appendChild(element('p', 'schedule-event__blurb', session.blurb))
    main.appendChild(element('p', 'schedule-event__meta', getDate(session.day).short + ' ' + getDate(session.day).date + ' · ' + roomName(session.room) + ' · ' + session.seats))
    card.appendChild(main)

    const choose = actionButton('schedule-event__choose', session.id === record.selected ? 'Selected' : 'Choose', 'choose', session.id)
    choose.setAttribute('aria-pressed', String(session.id === record.selected))
    choose.setAttribute('aria-label', (session.id === record.selected ? 'Selected ' : 'Choose ') + session.title)
    card.appendChild(choose)
    return card
  }

  function makeIntro(title, copy) {
    const intro = element('div', 'schedule-intro')
    const heading = element('h2', '', title)
    heading.tabIndex = -1
    intro.append(heading)
    if (copy) intro.appendChild(element('p', '', copy))
    return intro
  }

  function makeSectionHeading(text) {
    return element('h3', 'schedule-section-heading', text)
  }

  function renderTimeline(record, panel) {
    panel.appendChild(makeIntro('When can you come?'))
    panel.appendChild(makeDateButtons(record))
    const timeline = element('div', 'schedule-event-list')
    sessionsFor({ day: record.day }).forEach(function (session) {
      timeline.appendChild(makeEvent(session, record))
    })
    panel.appendChild(timeline)
  }

  function renderRooms(record, panel) {
    panel.appendChild(makeIntro('Pick a room', 'See the program for all three days.'))
    const group = element('div', 'schedule-choice-group')
    const options = element('div', 'schedule-room-board')
    rooms.forEach(function (room) {
      const count = sessionsFor({ room: room.id }).length
      const item = actionButton('schedule-room', '', 'room', room.id)
      item.setAttribute('aria-pressed', String(record.room === room.id))
      if (record.room === room.id) item.classList.add('is-active')
      item.appendChild(element('strong', '', room.name))
      item.appendChild(element('span', '', count + (count === 1 ? ' session' : ' sessions')))
      options.appendChild(item)
    })
    group.appendChild(options)
    panel.appendChild(group)

    const selectedRoom = getRoom(record.room)
    panel.appendChild(makeSectionHeading(selectedRoom.name))
    const groups = element('div', 'schedule-day-groups')
    dates.forEach(function (date) {
      const list = sessionsFor({ room: record.room, day: date.id })
      if (!list.length) return
      const section = element('section', 'schedule-day-group')
      section.appendChild(element('h4', '', date.label))
      list.forEach(function (session) {
        section.appendChild(makeEvent(session, record, { compact: true }))
      })
      groups.appendChild(section)
    })
    panel.appendChild(groups)
  }

  function renderInterestButtons() {
    const group = element('div', 'schedule-answer-grid')
    Object.keys(interestLabels).forEach(function (id) {
      group.appendChild(actionButton('schedule-answer', interestLabels[id], 'interest', id))
    })
    return group
  }

  function renderQuiz(record, panel) {
    if (!record.interest) {
      panel.appendChild(makeIntro('What would you like to do?', 'Choose an interest for a session recommendation.'))
      panel.appendChild(renderInterestButtons())
      return
    }

    const matches = sessionsFor({ tag: record.interest })
    const session = matches[record.routeIndex % matches.length]
    panel.appendChild(makeIntro(interestLabels[record.interest], 'Suggestion ' + (record.routeIndex % matches.length + 1) + ' of ' + matches.length))
    panel.appendChild(makeEvent(session, record, { recommendation: true }))

    const actions = element('div', 'schedule-secondary-actions')
    actions.appendChild(actionButton('schedule-secondary', 'Show another', 'route-next'))
    actions.appendChild(actionButton('schedule-secondary', 'Change answer', 'interest-clear'))
    panel.appendChild(actions)
  }

  function renderTakeawayButtons() {
    const board = element('div', 'schedule-takeaway-board')
    Object.keys(takeawayLabels).forEach(function (id, index) {
      const item = actionButton('schedule-takeaway schedule-takeaway--' + (index + 1), '', 'mood', id)
      item.appendChild(element('span', 'schedule-takeaway__number', '0' + (index + 1)))
      item.appendChild(element('strong', '', takeawayLabels[id]))
      board.appendChild(item)
    })
    return board
  }

  function renderBoard(record, panel) {
    if (!record.mood) {
      panel.appendChild(makeIntro('What would you like to take home?'))
      panel.appendChild(renderTakeawayButtons())
      return
    }

    panel.appendChild(makeIntro('Your shortlist'))
    const selected = element('div', 'schedule-takeaway-selected')
    selected.appendChild(element('span', 'schedule-takeaway-selected__mark', '✓'))
    selected.appendChild(element('strong', '', takeawayLabels[record.mood]))
    selected.appendChild(actionButton('schedule-secondary', 'Change', 'mood-clear'))
    panel.appendChild(selected)

    const shortlist = sessionsFor({ tag: record.mood })
    const list = element('div', 'schedule-event-list schedule-event-list--compact')
    shortlist.forEach(function (session) {
      list.appendChild(makeEvent(session, record, { compact: true }))
    })
    panel.appendChild(list)
  }

  function updateChoice(record) {
    const selected = getSession(record.selected)
    record.refs.choiceKicker.textContent = 'YOUR PICK'
    record.refs.choiceTitle.textContent = selected ? selected.title : 'No session selected'
    record.refs.choiceMeta.textContent = selected
      ? getDate(selected.day).label + ' · ' + selected.start + ' · ' + roomName(selected.room)
      : 'You can change your pick at any time.'
    record.refs.choice.classList.toggle('is-filled', !!selected)
    record.refs.choiceButton.textContent = 'Reset'
    record.refs.choiceButton.setAttribute('aria-label', 'Reset session picker')
  }

  function renderContent(record) {
    const panel = record.refs.panel
    panel.replaceChildren()
    if (record.mode === 'timeline') renderTimeline(record, panel)
    else if (record.mode === 'rooms') renderRooms(record, panel)
    else if (record.mode === 'quiz') renderQuiz(record, panel)
    else renderBoard(record, panel)
    updateChoice(record)
  }

  function resetRecord(record) {
    record.selected = null
    record.day = record.mode === 'timeline' ? 'fri-16' : null
    record.room = record.mode === 'rooms' ? 'studio-a' : null
    record.interest = null
    record.routeIndex = 0
    record.mood = null
  }

  function onClick(event) {
    const record = records.get(event.currentTarget)
    if (!record || !event.target.closest) return
    const target = event.target.closest('button[data-schedule-action]')
    if (!target || !event.currentTarget.contains(target)) return
    const action = target.dataset.scheduleAction
    const value = target.dataset.scheduleValue

    const previous = record.interest || record.mood
    if (action === 'choose') record.selected = value === record.selected ? null : value
    else if (action === 'date') record.day = value
    else if (action === 'room') record.room = value
    else if (action === 'interest') { record.interest = value; record.routeIndex = 0 }
    else if (action === 'route-next') record.routeIndex++
    else if (action === 'interest-clear') { record.interest = null; record.routeIndex = 0 }
    else if (action === 'mood') record.mood = value
    else if (action === 'mood-clear') record.mood = null
    else if (action === 'reset') resetRecord(record)
    else return

    renderContent(record)
    // A step change replaces the old trigger. Announce the next question or return to the answer.
    if (action === 'reset') return
    const panel = record.refs.panel
    const answer = action === 'interest-clear' || action === 'mood-clear'
    const targetAction = answer ? action.replace('-clear', '') : action
    const matchingButton = [...panel.querySelectorAll('button')].find(button =>
      button.dataset.scheduleAction === targetAction &&
      button.dataset.scheduleValue === (answer ? previous : value))
    const next = matchingButton || panel.querySelector('h2')
    next.focus()
  }

  function buildShell(host, record) {
    host.replaceChildren()
    const shell = element('section', 'schedule-shell')

    const identity = element('div', 'schedule-identity')
    identity.appendChild(element('span', 'schedule-logo', 'F/F'))
    identity.appendChild(element('strong', '', 'Form & Field'))
    identity.appendChild(element('span', '', 'North Pier · 16–18 May'))
    shell.appendChild(identity)

    const panel = element('div', 'schedule-panel')
    shell.appendChild(panel)

    const choice = element('aside', 'schedule-choice')
    choice.setAttribute('aria-live', 'polite')
    choice.appendChild(element('span', 'schedule-choice__mark', '→'))
    const copy = element('div', 'schedule-choice__copy')
    const kicker = element('span', 'schedule-choice__kicker')
    const title = element('strong', 'schedule-choice__title')
    const meta = element('span', 'schedule-choice__meta')
    copy.append(kicker, title, meta)
    choice.appendChild(copy)
    const reset = actionButton('schedule-choice__button', 'Reset', 'reset')
    choice.appendChild(reset)
    shell.appendChild(choice)
    host.appendChild(shell)

    record.refs = {
      panel: panel,
      choice: choice,
      choiceKicker: kicker,
      choiceTitle: title,
      choiceMeta: meta,
      choiceButton: reset
    }
  }

  function render(host, {execution, rowPadding, titleSize}) {
    // A tuning gesture changes only the styles, leaving the visitor's selection and focus intact.
    host.style.setProperty('--schedule-row-padding', rowPadding + 'px')
    host.style.setProperty('--schedule-title-size', titleSize + 'px')
    if (records.get(host)?.execution === execution) return
    const record = makeRecord(execution)
    records.set(host, record)
    host.addEventListener('click', onClick)
    buildShell(host, record)
    renderContent(record)
  }

  window.study = {concepts, fields, render}
})()

import { component } from './mithrilx.js'
import {PRINT_PX_PER_MM, LEADER_CATEGORY, getTeamBackground, getTeamForeground, findGroups} from './nametags.js'
import {font} from './style.js'


let people = []


const BookCovers = component('.book-covers', {
    css: `
        background-color: #ffd;
        min-height: 100vh;
    `,
    printCss: `
        background-color: white;
    `,
    oninit(vnode) {
        this.options = {
            width: 297,
            height: 210,
        }
    },
    needsBooklet(person) {
        switch (person.category) {
            case LEADER_CATEGORY:
            case 'Camper':
                return true
        }
        return false
    },
    view(vnode) {
        const groups = findGroups(people)
        return [
            m(PrintViewHeaderBar, {options: vnode.state.options}),
            people.filter(this.needsBooklet).map(person => m(BookCoverPage, {
                person,
                groups,
                options: this.options,
            }))
        ]
    },
})


const PrintViewHeaderBar = component('.bcpv-header', {
    printCss: 'display: none',
    css: `
        box-shadow: 0 3px 3px #888;
        background-color: #f6f6f6;
        padding: .5rem 0;
        text-align: center;
    `,
    view(vnode) {
        const {options} = vnode.attrs
        return [
            'Page size: ',
            m('input', {
                style: 'width: 2rem',
                value: options.width,
                oncreate(vn) {
                    vnode.state.width_input = vn.dom
                },
            }),
            ' mm × ',
            m('input', {
                style: 'width: 2rem',
                value: options.height,
                oncreate(vn) {
                    vnode.state.height_input = vn.dom
                },
            }),
            ' mm',
            m('span', {style: 'display: inline-block; width: 2rem'}),
            m('button', {
                onclick() {
                    options.width = parseFloat(vnode.state.width_input.value)
                    options.height = parseFloat(vnode.state.height_input.value)
                },
            }, 'Update'),
        ]
    },
})


const BookCoverPage = component('.bc-page', {
    css: `
        break-after: page;
        background-color: white;
        box-sizing: border-box;
        margin: 1rem auto;
        box-shadow: 0 3px 3px #888;
        border: 1px solid grey;
        display: grid;
        grid-template-columns: 1fr 1fr;
        font-family: ${font.rounded};
    `,
    printCss: `
        box-shadow: none;
        border: none;
        margin-top: 0;
        margin-bottom: 0
    `,

    view(vnode) {
        const {options, person, groups} = vnode.attrs
        return {
            style: {
                width: `${options.width * PRINT_PX_PER_MM}px`,
                height: `${options.height * PRINT_PX_PER_MM}px`,
                padding: `${options.margin * PRINT_PX_PER_MM}px`,
            },
            children: [
                m(BackCover, {options}),
                m(FrontCover, {person, groups, options}),
            ],
        }
    },
})


const BackCover = component('.back-cover', {
    css: {
        '': `
            display: flex;
        `,
        ' .text': `
            align-self: flex-end;
            margin: ${15 * PRINT_PX_PER_MM}px auto;
            font-size: 24pt;
        `,
    },
    view(vnode) {
        return {
            children: [
                m('.text', 'Übertweak Summer 2026'),
            ],
        }

    },
})


const FrontCover = component('.front-cover', {
    css: {
        '': `
            display: flex;
            flex-direction: column;
            justify-content: space-around;
        `,
        ' img.logo': `
            width: 75%;
            margin: 0 auto;
        `,
        ' .bc-name': `
            font-size: 20pt;
            text-align: center;
            font-weight: bold;
        `,
    },
    view(vnode) {
        const {person, groups} = vnode.attrs
        return {
            children: [
                m('img.logo[src="assets/logo.png"]'),
                m(NameBox, {person, groups}),
            ],
        }
    },
})


const NameBox = component('.name-box', {
    css: {
        '': `
            padding: 1.5rem;
            margin: 0 auto;
            border-radius: 1.5rem;
            text-align: center;
            min-width: 50%;
        `,
        ' .bc-team': `
            font-size: 1.2em;
            font-style: italic;
        `,
        ' .bc-leaders': `
            font-size: 0.7em;
            margin-top: .5em;
        `,
    },
    view(vnode) {
        const {person, groups} = vnode.attrs
        const [leaders] = groups[person.group]
        const groupName = person.group.includes('-') ? person.group.split('-')[0].trim() : person.group
        return {
            style: {
                background: getTeamBackground(person.group),
                color: getTeamForeground(person.group),
            },
            children: [
                m('.bc-name', person.name),
                m('.bc-team', groupName),
                leaders && person.category !== LEADER_CATEGORY ?
                    m('.bc-leaders', 'Leaders: ', leaders.map(l => l.uniqueName).join(', '))
                : null,
            ],
        }
    }
})


export async function main() {
    document.title = 'Book cover generator'

    const response = await fetch('data.json')
    if (!response.ok) {
        m.render(document.body, 'Error loading data.json. See console for details.')
        return
    }
    people = await response.json()

    const byFirstName = {}
    for (const person of people) {
        const firstName = person.name.split(' ')[0]
        if (!byFirstName[firstName]) {
            byFirstName[firstName] = []
        }
        byFirstName[firstName].push(person)
    }
    window.byFirstName = byFirstName
    for (const [firstName, multiples] of Object.entries(byFirstName)) {
        if (multiples.length === 1) {
            multiples[0].uniqueName = firstName
        } else {
            const byInitial = {}
            for (const person of multiples) {
                const initial = person.name.split(' ')[1][0]
                if (!byInitial[initial]) {
                    byInitial[initial] = []
                }
                byInitial[initial].push(person)
            }
            for (const [initial, multiples2] of Object.entries(byInitial)) {
                if (multiples2.length === 1) {
                    multiples2[0].uniqueName = `${firstName} ${initial}`
                } else {
                    for (const person of multiples2) {
                        person.uniqueName = person.name
                    }
                }
            }
        }
    }

    m.route(document.body, '/', {
        '/': BookCovers,
    })
}

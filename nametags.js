import { component } from './mithrilx.js'
import {font} from './style.js'


export const PRINT_PX_PER_IN = 96
export const MM_PER_IN = 25.4
export const PRINT_PX_PER_MM = PRINT_PX_PER_IN / MM_PER_IN

// If set to true, only generate one of each colour so we can
// test visibility.
const TEST_RUN_ONLY = false


// If ONLY_PRINT is non-empty, it must include the full name
// of the nametags to print.
const ONLY_PRINT = []

export const LEADER_CATEGORY = 'Leader'
const CATEGORIES_WHO_GET_TIMETABLES = [LEADER_CATEGORY, 'Cook/Helper']
export const TEAM_COLOURS = {
    'Neutrinos - Purple': '#70289d',
    'Electrons - Orange': '#f58c00',
    'Protons - Red': '#ed1c24',
    'Photons - Brown': '#741e0c',
    'Pions - Blue': '#183192',
    'Neutrons - Yellow': '#fff200',
    'Kaons - Green': '#bfff00',
    'Gluons - Pink': '#e098e0',
    'Higgs Bosons - Spectrum': 'linear-gradient(90deg,rgba(255, 97, 97, 1) 0%, rgba(87, 199, 133, 1) 50%, rgba(92, 154, 255, 1) 100%)',
}
const TEAMS_WITH_WHITE_WRITING = {
    'Photons - Brown': true,
    'Pions - Blue': true,
    'Neutrinos - Purple': true,
}

export const DO_NOT_SHOW_GROUP_MEMBERS = ['Higgs Bosons - Spectrum']
const GAMES_GROUPS = {
    '1': 'assets/flammable.png',
    '2': 'assets/serious-hazard.png',
    '3': 'assets/corrosive.png',
    '4': 'assets/explosive.png',
}

const DUTIES = {
    'Neutrinos - Purple': 'Mon b/f, Thu din. wash',
    'Electrons - Orange': 'Sun dinner serve, Mon lunch, Wed breakfast',
    'Protons - Red': 'Tue dinner serve, Thu lunch',
    'Photons - Brown': 'Sun dinner wash, Tue lunch, Thu breakfast',
    'Pions - Blue': 'Mon dinner serve, Wed lunch, Fri breakfast',
    'Neutrons - Yellow': 'Tue dinner wash, Thu dinner serve',
    'Kaons - Green': 'Mon dinner wash, Wed dinner serve, Fri lunch',
    'Gluons - Pink': 'Tue breakfast, Wed dinner wash',
}


// Global collection that the fetched data is dumped into
let people = []


const PrintView = component('.print-view', {
    css: `
        background-color: #ffd;
        min-height: 100vh;
    `,
    printCss: `
        background-color: white;
    `,
    oninit(vnode) {
        this.options = {
            width: 210,
            height: 297,
            margin: 5,
            tagWidth: 56,
            tagHeight: 96,
        }
    },
    view(vnode) {
        const groups = findGroups(people)
        const tagsPerPage = Math.floor((this.options.height - 2 * this.options.margin) / this.options.tagWidth)
        const pages = allocatePages(people, groups, tagsPerPage, this.options)
        return [
            m(PrintViewHeaderBar, {options: vnode.state.options}),
            pages.map(page => m(PrintViewPage, {
                options: this.options,
                page,
            }))
        ]
    },
})


export function findGroups(people) {
    const groups = {}
    for (const person of people) {
        if (!groups[person.group]) {
            groups[person.group] = [[], []]
        }
        groups[person.group][Number(person.category !== LEADER_CATEGORY)].push(person)
    }
    return groups
}


function allocatePages(people, groups, tagsPerPage, options) {
    let page = []
    const pages = [page]
    function addTag(tag) {
        if (page.length >= tagsPerPage) {
            page = []
            pages.push(page)
        }
        page.push(tag)
    }
    function addNametags(person) {
        if (ONLY_PRINT && ONLY_PRINT.length > 0 && !ONLY_PRINT.includes(person.name)) {
            return
        }
        addTag(m(NameTag, {
            options,
            person,
            groups,
        }))
        if (CATEGORIES_WHO_GET_TIMETABLES.includes(person.category)) {
            addTag(m(TimetableTag, {options, person, groups}))
        }
    }
    for (const [groupName, [leaders, campers]] of Object.entries(groups)) {
        leaders.sort()
        campers.sort()
        if (TEST_RUN_ONLY) {
            addNametags(campers[0])
        } else {
            leaders.map(addNametags)
            campers.map(addNametags)
        }
    }
    return pages
}


const PrintViewHeaderBar = component('.pv-header', {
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
            'Min margin: ',
            m('input', {
                style: 'width: 2rem',
                value: options.margin,
                oncreate(vn) {
                    vnode.state.margin_input = vn.dom
                },
            }),
            ' mm',
            m('span', {style: 'display: inline-block; width: 2rem'}),
            'Tag print area: ',
            m('input', {
                style: 'width: 2rem',
                value: options.tagWidth,
                oncreate(vn) {
                    vnode.state.tagWidth_input = vn.dom
                },
            }),
            ' mm × ',
            m('input', {
                style: 'width: 2rem',
                value: options.tagHeight,
                oncreate(vn) {
                    vnode.state.tagHeight_input = vn.dom
                },
            }),
            ' mm',
            m('span', {style: 'display: inline-block; width: 2rem'}),
            m('button', {
                onclick() {
                    options.width = parseFloat(vnode.state.width_input.value)
                    options.height = parseFloat(vnode.state.height_input.value)
                    options.margin = parseFloat(vnode.state.margin_input.value)
                    options.tagWidth = parseFloat(vnode.state.tagWidth_input.value)
                    options.tagHeight = parseFloat(vnode.state.tagHeight_input.value)
                },
            }, 'Update'),
        ]
    },
})


const PrintViewPage = component('.pv-page', {
    css: `
        break-after: page;
        background-color: white;
        box-sizing: border-box;
        margin: 1rem auto;
        box-shadow: 0 3px 3px #888;
        border: 1px solid grey;
        display: grid;
    `,
    printCss: `
        box-shadow: none;
        border: none;
        margin-top: 0;
        margin-bottom: 0
    `,

    view(vnode) {
        const {options, page} = vnode.attrs
        return {
            style: {
                width: `${options.width * PRINT_PX_PER_MM}px`,
                height: `${options.height * PRINT_PX_PER_MM}px`,
                gridTemplateRows: `repeat(${page.length}, 1fr)`,
                padding: `${options.margin * PRINT_PX_PER_MM}px`,
            },
            children: page,
        }
    },
})


const NameTag = component('.name-tag', {
    css: `
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin: 0 auto;
        border: 1px solid #eee;
        box-sizing: border-box;
        overflow: hidden;
        font-family: ${font.text};
    `,
    view(vnode) {
        const {options, person, groups} = vnode.attrs
        return {
            style: {
                width: `${options.tagHeight * 2 * PRINT_PX_PER_MM}px`,
                height: `${options.tagWidth * PRINT_PX_PER_MM}px`,
            },
            children: [
                m(NameTagFront, {options, person, groups}),
                m(NameTagBack, {options, person, groups}),
            ],
        }
    },
})


const TimetableTag = component('.timetable-tag', {
    css: `
        display: grid;
        grid-template-columns: 1fr 1fr;
        margin: 0 auto;
        border: 1px solid #eee;
        box-sizing: border-box;
        overflow: hidden;
        font-family: ${font.text};
    `,
    view(vnode) {
        const {options, person, groups} = vnode.attrs
        return {
            style: {
                width: `${options.tagHeight * 2 * PRINT_PX_PER_MM}px`,
                height: `${options.tagWidth * PRINT_PX_PER_MM}px`,
            },
            children: [
                m(TimetableSide, {options, person, left: true, imgSrc: 'assets/timetable.png'}),
                m(TimetableSide, {options, person, left: false, imgSrc: 'assets/duties.png'}),
            ],
        }
    },
})


const TimetableSide = component('.tt-side', {
    css: {
        ' .main': `
            flex-grow: 1;
            flex-direction: column;
            display: flex;
            justify-content: center;
            min-height: 0;
            min-width: 0;
        `,
        ' .img-container': `
            width: 100%;
            height: 100%;
        `,
    },
    view(vnode) {
        const {options, person, left, imgSrc} = vnode.attrs
        return m(RotatedNameTagSide, {left, options}, [
            m(NamePanel, {options, person}),
            m('.main', m('.img-container',
                m(BigImage, {src: imgSrc}),
            )),
        ])
    }
})


const RotatedNameTagSide = component('.rotated-name-tag-side', {
    css: {
        '': `
            box-sizing: border-box;
            text-align: center;
            overflow: hidden;
        `,
        ' .nt-inner': `
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
        `,
    },
    view(vnode) {
        const {left, options} = vnode.attrs
        return {
            style: {
                width: `${options.tagHeight * PRINT_PX_PER_MM}px`,
                height: `${options.tagWidth * PRINT_PX_PER_MM}px`,
            },
            children: m('.nt-inner', {
                style: {
                    width: `${options.tagWidth * PRINT_PX_PER_MM}px`,
                    height: `${options.tagHeight * PRINT_PX_PER_MM}px`,
                    top: `${(options.tagWidth - options.tagHeight) / 2 * PRINT_PX_PER_MM}px`,
                    left: `${(options.tagHeight - options.tagWidth) / 2 * PRINT_PX_PER_MM}px`,
                    transform: `rotate(${left ? '-' : ''}90deg)`,
                },
            }, [...vnode.children],
        )}
    }
})


const NameTagFront = {
    view(vnode) {
        const {options, person, groups} = vnode.attrs
        return m(RotatedNameTagSide, {left: true, options}, [
            m(NamePanel, {options, person}),
            m(CampLogo),
            m(GamesGroupSymbolAndUsernameAndPassword, {person}),
            m(NamePanel, {options, person}),
        ])
    }
}


const GamesGroupSymbolAndUsernameAndPassword = component('.gg-un-pw', {
    css: `
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        margin: 0 .5rem;
    `,
    view(vnode) {
        const {person} = vnode.attrs
        return [
            m(GamesGroupSymbol, {person}),
            m(UsernameAndPassword, {
                person,
                style: `
                    flex-grow: 1;
                `,
            }),
        ]
    },
})


const GamesGroupSymbol = component('.games-group-symbol', {
    removeIfNull: true,
    css: {
        ' img': `
            max-width: 3rem;
        `,
    },
    view(vnode) {
        const {person} = vnode.attrs
        const src = GAMES_GROUPS[person.gamesGroup]
        if (!src) {
            return null
        }
        return m(`img[src=${src}]`)
    },
})


const UsernameAndPassword = component('.username-and-password', {
    removeIfEmpty: true,
    css: `
        line-height: 1.1;
        font-size: .8em;
        align-self: center;
    `,
    view(vnode) {
        const {person, ...attrs} = vnode.attrs
        if (!person.username) {
            return
        }
        return {
            ...attrs,
            children: [
                m('.row', [m('strong', 'Username: '), person.username]),
                m('.row', [m('strong', 'Password: '), person.password]),
            ],
        }
    },
})


const NamePanel = {
    view(vnode) {
        const {options, person} = vnode.attrs
        return m(TeamColourPanel, {
            person,
            style: {minHeight: `${.25 * options.tagHeight * PRINT_PX_PER_MM}px`},
        }, m(Name, person.name))
    }
}


const Name = component('.name', {
    css: `
        font-size: 1.9rem;
        margin: auto;
        align-self: center;
        line-height: 1.1;
        font-family: ${font.rounded};
        font-weight: bold;
    `,
})


export function getTeamBackground(group) {
    return TEAM_COLOURS[group]
}


export function getTeamForeground(group) {
    return TEAMS_WITH_WHITE_WRITING[group] ? 'white' : 'black'
}


const TeamColourPanel = component('.team-colour-panel', {
    css: `
        display: flex;
        padding: 0 1rem;
    `,
    view(vnode) {
        const {person, ...attrs} = vnode.attrs
        const background = getTeamBackground(person.group)
        const color = getTeamForeground(person.group)
        if (!background) {
            return {
                style: 'color: red; font-weight: bold',
                children: `No team colour set for team: ${person.group}`,
            }
        }
        return {
            style: {
                color,
                background,
                ...attrs?.style,
            }
        }
    }
})


const NameTagBack = {
    view(vnode) {
        const {options, person, groups} = vnode.attrs
        return m(RotatedNameTagSide, {left: false, options}, [
            m(NamePanel, {options, person}),
            DO_NOT_SHOW_GROUP_MEMBERS.includes(person.group) ? [
                m(CampLogo),
                m(UsernameAndPassword, {person}),
                m(NamePanel, {options, person}),
            ] : m(SmallGroupPanel, {person, groups}),
            m(DutiesPanel, {person, groups}),
        ])
    }
}


const SmallGroupPanel = component('.small-group-panel', {
    css: {
        '': `
            display: flex;
            flex-direction: column;
            justify-content: center;
            flex-grow: 1;
            overflow: hidden;
            color: #224;
            font-size: .9em;
        `,
        ' .team-name': `
            font-family: ${font.rounded};
            font-weight: bold;
            font-size: 1.2em;
            color: black;
        `,
        ' .leader-name': `
            font-weight: bold;
        `,
    },
    view(vnode) {
        const {person, groups} = vnode.attrs
        const groupName = person.group.includes('-') ? person.group.split('-')[0].trim() : person.group
        const [leaders, campers] = groups[person.group]
        return [
            m('.team-name', groupName),
            leaders.map(leader => m('.leader-name', leader.name)),
            campers.map(camper => m('div', camper.name)),
        ]
    }
})


const DutiesPanel = component('.duties-panel', {
    removeIfEmpty: true,
    css: `
        font-size: .7em;
        font-weight: lighter;
        font-style: italic;
        text-wrap: balance;
        margin-bottom: .5em;
    `,
    view(vnode) {
        const {person} = vnode.attrs
        const duties = DUTIES[person.group]
        return duties ? `Duties: ${duties}` : null
    },
})


const CampLogo = {
    view(vnode) {
        return m(BigImage, {src: 'assets/logo.png'})
    }
}


const BigImage = component('img.big', {
    css: `
        max-width: 100%;
        max-height: 100%;
    `,
})


export async function main() {
    document.title = 'Name tag generator'

    const response = await fetch('data.json')
    if (!response.ok) {
        m.render(document.body, 'Error loading data.json. See console for details.')
        return
    }
    people = await response.json()

    m.route(document.body, '/', {
        '/': PrintView,
    })
}

import {load, runJsScript} from "./loaders.js"


export async function main() {
    await load({
        fontCssUrls: [
            'https://fonts.googleapis.com/css2?family=Comfortaa:wght@300..700&family=Figtree:ital,wght@0,300..900;1,300..900&display=swap'
        ],
        font: {
            rounded: '"Comfortaa", sans-serif',
            default: '"Figtree", sans-serif',
        },
        jsUrls: ['libs/mithril.js'],
        mainModuleUrl: './nametags.js',
    })
}

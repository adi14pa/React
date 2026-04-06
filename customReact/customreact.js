
function customRender(reactElement,container){
    
    document.createElement(reactElement.type)
    domElement.innerHTML = reactElement.children
    for(const prop in reactElement.props){
        if(prop == 'children')continue
        document.setAttribute(prop,reactElement.props[prop])
    }
    container.appendChild(domElement)
}   

const reactElement = 
    {
    type:'a',
    props:{
        href:"https://google.com",
        tagret:'_blank'
    },
    children:"Click me to visit people"
}
const mainContainer = document.querySelection('#root')

customRender(reactElement,mainContainer)
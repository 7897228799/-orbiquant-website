import logo from '../assets/orbiquant-logo.png';
export default function Brand({compact=false}){return <span className={'brand '+(compact?'brand-compact':'')}><img src={logo} alt="Orbiquant"/></span>}

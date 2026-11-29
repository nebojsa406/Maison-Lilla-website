import "./Header.css";

export function Header({ configData }) {
    const titleTxt = configData.titleTxt;
    const servicesArray =  configData.servicesArray;
    const contactBtnTxt = configData.contactBtnTxt;

    return (
        <header className="header">
            <a className="logo" href="top">{titleTxt}</a>
            <div className="header-links-div">
                {servicesArray.map((service, index) => (
                    <a href={service} key={index}>{service.charAt(0).toUpperCase() + service.slice(1)}</a>
                ))}
            </div>
            <a className="contact-btn" href="contact">{contactBtnTxt}</a>
        </header>
    )
}
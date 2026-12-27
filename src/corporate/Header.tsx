
export default function Header() {
  return (
    <>
<div className="progress"></div>
<header><nav className="nav" aria-label="Main navigation"><a className="brand" href="#home" aria-label="Anythink/g AI home"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><path d="M20 5 34 29H6L20 5Z" stroke="currentColor" strokeWidth="1.5"></path><path d="M20 5v15l14 9M20 20 6 29" stroke="var(--accent)" strokeWidth="1.5"></path><circle cx="20" cy="5" r="3.5" fill="currentColor"></circle><circle cx="34" cy="29" r="3.5" fill="currentColor"></circle><circle cx="6" cy="29" r="3.5" fill="currentColor"></circle><circle cx="20" cy="20" r="4" fill="var(--accent)"></circle></svg><span>Anythink<span className="slash">/</span>g AI</span></a><button className="menu" aria-expanded="false" aria-controls="nav-links">Menu</button><ul className="links" id="nav-links"><li><a href="#home" className="active">Home</a></li><li><a href="#about">About Us</a></li><li><a href="#companies">Our Companies</a></li><li><a href="#capabilities">Capabilities</a></li><li><a href="#founder">Our Founder</a></li><li><a href="#insights">Insights</a></li><li><a href="#partnerships">Partnerships</a></li><li><a href="#contact">Contact Us</a></li></ul></nav></header>
    </>
  );
}

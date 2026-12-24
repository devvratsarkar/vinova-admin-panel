import { Breadcrumb } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import './pageheader.css';

const HomeIcon = () => (
  <svg className="breadcrumb-home-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2 12h3v8h5v-6h4v6h5v-8h3z" /></svg>
);

const DASHBOARD = "/dashboard";

// `active` is sometimes written as ["Edit Carrier/"] or "Edit Page / ": show it as plain text without the stray slash
const cleanLabel = (value) => {
  const text = Array.isArray(value) ? value.join(" ") : value;
  return typeof text === "string" ? text.replace(/[\s/]+$/, "").trim() : text;
};

const PageHeader = (rawProps) => {
  // a "Home" crumb always has somewhere to go (the dashboard), even when the page forgot to pass a link
  const props = {
    ...rawProps,
    titles: cleanLabel(rawProps.titles),
    active: cleanLabel(rawProps.active),
    links: rawProps.items?.map((value, index) => {
      const link = rawProps.links?.[index];
      return link || (index === 0 && value === "Home" ? DASHBOARD : link);
    }),
  };
  return (
    <div className=''>
      <div className="page-header">
        <div>
          <h1 className="page-title">{props.titles}</h1>
          <Breadcrumb>
            {props?.items && props?.items?.length > 0 && props?.items?.map((value, index) => {
              const link = props.links ? props.links[index] : null;

              if (typeof link === "function") {
                // If the link is a function, use a button to trigger it
                return (
                  <Breadcrumb.Item key={index} className="breadcrumb-item">
                    <button
                      type="button"
                      onClick={link}
                      style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 0 }}
                    >
                      {index === 0 && value === "Home" ? <HomeIcon /> : null}{value}
                    </button>
                  </Breadcrumb.Item>
                );
              } else if (typeof link === "string" && link) {
                return (
                  <Breadcrumb.Item key={index} className="breadcrumb-item">
                    <Link to={link}>{index === 0 && value === "Home" ? <HomeIcon /> : null}{value}</Link>
                  </Breadcrumb.Item>
                );
              } else {
                return (
                  <Breadcrumb.Item key={index} className="breadcrumb-item">
                    {value}
                  </Breadcrumb.Item>
                );
              }
            })}
            <Breadcrumb.Item className="breadcrumb-item active" aria-current="page">{props.active}</Breadcrumb.Item>
          </Breadcrumb>
        </div>
        {props.children ? <div className="page-options">{props.children}</div> : null}
      </div>
    </div>
  );
};

export default PageHeader;

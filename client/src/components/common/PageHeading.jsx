function PageHeading({ title, description }) {
  return (
    <header>
      <h1 className="page-heading">{title}</h1>
      <p className="page-description">{description}</p>
    </header>
  )
}

export default PageHeading

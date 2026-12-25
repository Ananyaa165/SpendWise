import { ChartNoAxesCombined } from 'lucide-react'
import { Link } from 'react-router-dom'

function Brand() {
  return (
    <Link className="brand" to="/dashboard" aria-label="SpendWise home">
      <span className="brand-mark">
        <ChartNoAxesCombined size={19} strokeWidth={2.4} aria-hidden="true" />
      </span>
      <span>SpendWise</span>
    </Link>
  )
}

export default Brand

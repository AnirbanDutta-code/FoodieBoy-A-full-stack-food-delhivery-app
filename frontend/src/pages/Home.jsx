import { Link, Navigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import './Home.css'
import '@google/model-viewer';


export default function Home({ user }) {
  return <Navigate to="/restaurants" replace />;
}

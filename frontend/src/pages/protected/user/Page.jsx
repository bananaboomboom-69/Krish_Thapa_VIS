import React from 'react'
import { Outlet } from 'react-router-dom'

const Page = () => {
  return (
    <div>
        Page

        <Outlet/>
    </div>
  )
}

export default Page
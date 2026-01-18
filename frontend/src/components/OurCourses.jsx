import React from 'react'
import react_image from '../assets/hero.jpg'

const OurCourses = () => {

  const courses = [
    {
      title: "Course Title 1",
      desc: "Brief description of the course content and objectives.",
      imgSrc: react_image,
    },
    {
      title: "Course Title 2",
      desc: "Brief description of the course content and objectives.",
      imgSrc: react_image,
    },
    {
      title: "Course Title 3",
      desc: "Brief description of the course content and objectives.",
      imgSrc: react_image,
    },
  ];
  return (
    <div>
        {/* heading */}
        <div className='text-2xl font-bold mb-4 text-center py-12'>Our Courses</div>

        {/* content */}
        <div className='max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 pb-12'>
          {courses.map((course) => (
            <div key={course.title} className='bg-white rounded-2xl shadow-md hover:shadow-lg hover:-translate-y-1 transition-all duration-300'>
              <img src={course.imgSrc} alt={course.title} className='w-full h-48 object-cover rounded-t-2xl' />
              <div className='p-6'>
                <h4 className='text-xl font-semibold mb-2'>{course.title}</h4>
                <p className='text-slate-500'>{course.desc}</p>
              </div>
            </div>
          ))}

          <div className='flex items-center justify-center w-[80vw] rounded-2xl hover:shadow-lg hover:-translate-y-1 transition-all duration-300'>
            <button className='bg-yellow-600 text-white px-4 py-2 rounded-xl hover:bg-yellow-700 text-center border'>View All Courses</button>
          </div>
        </div>

    </div>
  )
}

export default OurCourses
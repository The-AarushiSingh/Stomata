import React, { useEffect, useRef, useState } from 'react'
import Nav from './Nav'
import { categories } from '../category'
import CategoryCard from './CategoryCard'
import { FaCircleChevronLeft } from "react-icons/fa6";
import { FaCircleChevronRight } from "react-icons/fa6";
import { useSelector } from 'react-redux';
import FoodCard from './FoodCard';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../App';

function UserDashboard() {
  const { currentCity, shopInMyCity, itemsInMyCity, searchItems } = useSelector(state => state.user)
  const cateScrollRef = useRef()
  const shopScrollRef = useRef()
  const navigate = useNavigate()
  const [showLeftCateButton, setShowLeftCateButton] = useState(false)
  const [showRightCateButton, setShowRightCateButton] = useState(false)
  const [showLeftShopButton, setShowLeftShopButton] = useState(false)
  const [showRightShopButton, setShowRightShopButton] = useState(false)
  const [updatedItemsList, setUpdatedItemsList] = useState([])

  // Debug: Log data
  useEffect(() => {
    console.log('UserDashboard - Current City:', currentCity);
    console.log('UserDashboard - Shops:', shopInMyCity?.length);
    console.log('UserDashboard - Items:', itemsInMyCity?.length);
  }, [currentCity, shopInMyCity, itemsInMyCity]);

  const handleFilterByCategory = (category) => {
    if (category === "All") {
      setUpdatedItemsList(itemsInMyCity)
    } else {
      const filteredList = itemsInMyCity?.filter(i => i.category === category)
      setUpdatedItemsList(filteredList)
    }
  }

  useEffect(() => {
    setUpdatedItemsList(itemsInMyCity)
  }, [itemsInMyCity])

  const updateButton = (ref, setLeftButton, setRightButton) => {
    const element = ref.current
    if (element) {
      setLeftButton(element.scrollLeft > 0)
      setRightButton(element.scrollLeft + element.clientWidth < element.scrollWidth)
    }
  }

  const scrollHandler = (ref, direction) => {
    if (ref.current) {
      ref.current.scrollBy({
        left: direction === "left" ? -200 : 200,
        behavior: "smooth"
      })
    }
  }

  // Fix: Separate useEffect for category scroll
  useEffect(() => {
    const cateElement = cateScrollRef.current;
    if (cateElement) {
      const handleScroll = () => {
        updateButton(cateScrollRef, setShowLeftCateButton, setShowRightCateButton);
      };
      
      cateElement.addEventListener('scroll', handleScroll);
      // Initial check
      setTimeout(() => {
        updateButton(cateScrollRef, setShowLeftCateButton, setShowRightCateButton);
      }, 100);
      
      return () => {
        cateElement.removeEventListener('scroll', handleScroll);
      };
    }
  }, []); // Empty dependency array

  // Fix: Separate useEffect for shop scroll
  useEffect(() => {
    const shopElement = shopScrollRef.current;
    if (shopElement) {
      const handleScroll = () => {
        updateButton(shopScrollRef, setShowLeftShopButton, setShowRightShopButton);
      };
      
      shopElement.addEventListener('scroll', handleScroll);
      // Initial check
      setTimeout(() => {
        updateButton(shopScrollRef, setShowLeftShopButton, setShowRightShopButton);
      }, 100);
      
      return () => {
        shopElement.removeEventListener('scroll', handleScroll);
      };
    }
  }, [shopInMyCity]); // Re-run when shops load

  // Loading state
  if (!itemsInMyCity && !searchItems) {
    return (
      <div className='w-screen min-h-screen flex flex-col items-center bg-[#fff9f6]'>
        <Nav />
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#ff4d2d] mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading delicious food...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='w-screen min-h-screen flex flex-col gap-5 items-center bg-[#fff9f6] overflow-y-auto'>
      <Nav />

      {searchItems && searchItems.length > 0 && (
        <div className='w-full max-w-6xl flex flex-col gap-5 items-start p-5 bg-white shadow-md rounded-2xl mt-4'>
          <h1 className='text-gray-900 text-2xl sm:text-3xl font-semibold border-b border-gray-200 pb-2'>
            Search Results
          </h1>
          <div className='w-full h-auto flex flex-wrap gap-6 justify-center'>
            {searchItems.map((item) => (
              <FoodCard data={item} key={item._id} />
            ))}
          </div>
        </div>
      )}

      {/* Categories Section */}
      <div className="w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]">
        <h1 className='text-gray-800 text-2xl sm:text-3xl'>Inspiration for your first order</h1>
        <div className='w-full relative'>
          {showLeftCateButton && (
            <button 
              className='absolute left-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10' 
              onClick={() => scrollHandler(cateScrollRef, "left")}
            >
              <FaCircleChevronLeft />
            </button>
          )}
          
          <div className='w-full flex overflow-x-auto gap-4 pb-2 scrollbar-hide' ref={cateScrollRef}>
            {categories?.map((cate, index) => (
              <CategoryCard 
                name={cate.category} 
                image={cate.image} 
                key={index} 
                onClick={() => handleFilterByCategory(cate.category)}
              />
            ))}
          </div>
          
          {showRightCateButton && (
            <button 
              className='absolute right-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10' 
              onClick={() => scrollHandler(cateScrollRef, "right")}
            >
              <FaCircleChevronRight />
            </button>
          )}
        </div>
      </div>

      {/* Best Shops Section */}
      <div className='w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]'>
        <h1 className='text-gray-800 text-2xl sm:text-3xl'>Best Shop in {currentCity || 'Your City'}</h1>
        <div className='w-full relative'>
          {showLeftShopButton && (
            <button 
              className='absolute left-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10' 
              onClick={() => scrollHandler(shopScrollRef, "left")}
            >
              <FaCircleChevronLeft />
            </button>
          )}
          
          <div className='w-full flex overflow-x-auto gap-4 pb-2 scrollbar-hide' ref={shopScrollRef}>
            {shopInMyCity && shopInMyCity.length > 0 ? (
              shopInMyCity?.map((shop, index) => (
                <CategoryCard 
                  name={shop.name} 
                  image={shop.image} 
                  key={index} 
                  onClick={() => navigate(`/shop/${shop._id}`)}
                />
              ))
            ) : (
              <div className="text-gray-500 py-4">No shops available in {currentCity}</div>
            )}
          </div>
          
          {showRightShopButton && (
            <button 
              className='absolute right-0 top-1/2 -translate-y-1/2 bg-[#ff4d2d] text-white p-2 rounded-full shadow-lg hover:bg-[#e64528] z-10' 
              onClick={() => scrollHandler(shopScrollRef, "right")}
            >
              <FaCircleChevronRight />
            </button>
          )}
        </div>
      </div>

      {/* Suggested Food Items */}
      <div className='w-full max-w-6xl flex flex-col gap-5 items-start p-[10px]'>
        <h1 className='text-gray-800 text-2xl sm:text-3xl'>Suggested Food Items</h1>
        <div className='w-full h-auto flex flex-wrap gap-[20px] justify-center'>
          {updatedItemsList && updatedItemsList.length > 0 ? (
            updatedItemsList?.map((item, index) => (
              <FoodCard key={item._id || index} data={item} />
            ))
          ) : (
            <div className="text-gray-500 py-4">No food items available</div>
          )}
        </div>
      </div>
    </div>
  )
}

export default UserDashboard
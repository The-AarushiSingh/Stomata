import axios from 'axios'
import React, { useEffect } from 'react'
import { serverUrl } from '../App'
import { useDispatch, useSelector } from 'react-redux'
import { setCurrentAddress, setCurrentCity, setCurrentState, setUserData } from '../redux/userSlice'
import { setAddress, setLocation } from '../redux/mapSlice'

function useGetCity() {
    const dispatch = useDispatch()
    const { userData, currentCity } = useSelector(state => state.user)
    const apiKey = import.meta.env.VITE_GEOAPIKEY

    useEffect(() => {
        // Check if geolocation is available
        if (!navigator.geolocation) {
            console.error('Geolocation is not supported by this browser')
            // Set default city
            dispatch(setCurrentCity('Greater Noida'))
            return
        }

        // Get user location
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                console.log('📍 Position obtained:', position)
                const latitude = position.coords.latitude
                const longitude = position.coords.longitude
                
                dispatch(setLocation({ lat: latitude, lon: longitude }))
                
                try {
                    const result = await axios.get(
                        `https://api.geoapify.com/v1/geocode/reverse?lat=${latitude}&lon=${longitude}&format=json&apiKey=${apiKey}`
                    )
                    console.log('📍 Geoapify response:', result.data)
                    
                    const city = result?.data?.results[0]?.city || 
                                result?.data?.results[0]?.county || 
                                'Greater Noida'
                    const state = result?.data?.results[0]?.state || ''
                    const address = result?.data?.results[0]?.address_line2 || 
                                   result?.data?.results[0]?.address_line1 || ''
                    
                    dispatch(setCurrentCity(city))
                    dispatch(setCurrentState(state))
                    dispatch(setCurrentAddress(address))
                    dispatch(setAddress(address))
                    
                    console.log('✅ City set to:', city)
                } catch (error) {
                    console.error('❌ Error fetching location:', error)
                    // Set default city on error
                    dispatch(setCurrentCity('Greater Noida'))
                }
            },
            (error) => {
                console.error('❌ Geolocation error:', error)
                // Set default city if geolocation fails
                dispatch(setCurrentCity('Greater Noida'))
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        )
    }, []) // Remove userData dependency - run once on mount

    // Also try to get city from IP as fallback
    useEffect(() => {

    if (currentCity) return;

    const getCityFromIP = async () => {
        try {
            const response = await axios.get("https://ipapi.co/json/");

            if (response.data?.city) {
                console.log("📍 City from IP:", response.data.city);
                dispatch(setCurrentCity(response.data.city));
            }

        } catch (err) {
            console.log("IP geolocation fallback failed");
        }
    };

    const timeout = setTimeout(getCityFromIP, 5000);

    return () => clearTimeout(timeout);

}, [currentCity]);


}

export default useGetCity
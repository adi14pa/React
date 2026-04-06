import { useEffect, useState } from "react"

function useCurrencyInfo(currency){
    const [data, setData] = useState({});

    useEffect(() => {
         fetch(`https://api.exchangerate-api.com/v4/latest/${currency}`)
           .then((res) => res.json())
           .then((res) => setData(res.rates))
          .catch((error) => {
                console.error("Error fetching currency data:", error);
                
                setData({
                    USD: 1,
                    EUR: 0.85,
                    GBP: 0.73,
                    JPY: 110,
                    INR: 83,
                    CAD: 1.25,
                    AUD: 1.35,
                    CHF: 0.92
                });
          });
    }, [currency])

    console.log(data);
    return data
}


export default useCurrencyInfo;
import React from 'react'
import { useNavigate } from 'react-router-dom'
import { imageUrl } from '../config'

const Crouselitem = ({item}) => {
    const nvg = useNavigate()
  return (
    <div>
              <div className="product-box product-box2" onClick={()=>{nvg(`/productdetails/${item._id}`)}} >
               {/* {console.log("dkdkdkmvmmvmvvmmvmvmvmvmv",`/productdetails/${item._id}`)} */}
                <div className="product-imgbox">
                  <div className="product-front">
                    <div onClick={()=>{console.log("Dddddccccc")}} className={item._id}>
                    <img src={imageUrl(item.product_image1)} onClick={()=>{nvg(`/productdetails/${item._id}`)}} alt="" />
                    </div>
                  </div>

               
                  <div className="on-sale1">on sale</div>
                </div>
                <div className="product-detail product-detail2" onClick={()=>{ nvg(`/productdetails/${item._id}`, console.log("ffffflllllllllll"))}}>
                 
                  <a href="#" onClick={(e) => e.preventDefault()}>
                    <h3 style={{fontWeight: 400,fontSize:'12px'}}>{item.product_name}</h3>
                  </a>
                  <h5 style={{fontSize:'12px',color:'black'}}>
                  {item.selling_price}
              
                  <span
                                                  style={{
                                                    fontSize: "10px",
                                                    color: "#059fe2",
                                                    lineHeight: "20px",
                                                    paddingLeft: "3px",
                                                    fontWeight: "400",
                                                  }}
                                                >
                                                  ₹{item?.mrp_price}
                                                  
                                                </span>
                                                <p style={{
                                                    fontSize: "10px",
                                                    color: "#059fe2",
                                                    lineHeight: "20px",
                                                    paddingLeft: "3px",
                                                    fontWeight: "400",
                                                    display:'inline',
                                                    textDecoration:'none',
                                                    textDecorationLine:'none'
                                                  }}>
                                                  {`(${parseInt(
                                                    ((item.mrp_price -
                                                      item.selling_price) /
                                                      item.mrp_price) *
                                                      100
                                                  )} %off)`}
                                                  </p>
                    {/* {item.stockrecords[0]?.discount == 0 ? '' : <span style={{fontSize: '10px',color: '#c1c1c1',lineHeight: '20px',textDecoration: 'line-through',paddingLeft:'3px',fontWeight:'400'}}>₹{item.stockrecords[0]?.mrp}</span>}{item.stockrecords[0]?.discount == 0 ? '' : <span style={{fontSize: '10px',textDecoration:'none', color: '#059fe2',lineHeight: '20px',paddingLeft:'3px',fontWeight:'400'}}>{item.stockrecords[0]?.discount_type == "amount" ? `(₹${item.stockrecords[0]?.discount} off)` : `(${item.stockrecords[0]?.discount} %off)`}</span>} */}
                  </h5>
                </div>
              </div>
            </div>
  )
}

export default Crouselitem
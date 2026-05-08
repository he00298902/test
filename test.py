import math
import numpy


def N(z):
    return 0.5 * (1+math.erf(z/math.sqrt(2)))

def f_p_c(S0, k1, k2, k3, k4, r, q, sigma, t):
    #S0現在標的價格
    #K1~k4 不同的履約價格
    #r 無風險利率
    #q 股息率
    #sigma 波動率
    # t期間
    if S0 <= 0:
        raise ValueError("S0要大於0")
    
    if k1 <= 0 or k2 <= 0 or k3 <= 0 or k4 <= 0:
        raise ValueError('各個履約價個要大於0')
    
    if sigma <=0:
        raise ValueError('sigma要大於0')
    
    if t <=0:
        raise ValueError('t要大於0')
    
    if k4 == k3:
        raise ValueError('k4不可以等於k3,因為斜率會等於0')
    
    if not (k1 < k2 < k3 < k4):
        raise ValueError("履約價必須符合 k1 < k2 < k3 < k4")

    sqrt_time = math.sqrt(t)    

    def dq(k):# 把某一個履約價 k，轉成算機率用的 dQ 值。
        return(math.log(S0/k)+(r-q-sigma**2/2)*t)/(sigma * sqrt_time)
    
    def dr(k): #把某一個履約價 k，轉成算股價價值用的 dR 值。
        return(math.log(S0/k)+(r-q+sigma**2/2)*t)/(sigma * sqrt_time)
    
    d1_Q = dq(k1)
    d2_Q = dq(k2)
    d3_Q = dq(k3)
    d4_Q = dq(k4)

    d1_R = dr(k1)
    d2_R = dr(k2)
    d3_R = dr(k3)
    d4_R = dr(k4)
    
    discount = math.exp(-r*t)
    forward_stock = S0 * math.exp((r-q) * t)
    # k1 到 k2 淨損益= s_t - k1

    part1 = forward_stock * (N(d1_R)-N(d2_R))
    part2 = k1 * (N(d1_Q) - N(d2_Q))

    # k2 到 k3 淨損益 = k2 - k1 
    part3 = (k2 - k1) * (N(d2_Q)-N(d3_Q))

    # k3 到 k4 淨損益 = 到0 

    slope = (k2 - k1)/(k4 - k3)
    stock_k3_k4 = forward_stock * (N(d4_R)- N(d3_R))

    part4 = slope*( stock_k3_k4 - k4 *(N(d3_Q)-N(d4_Q)))

    c = discount *(part1 - part2 + part3 -part4)
    return c

if __name__ == "__main__":
    print(f_p_c(S0=100, k1=90, k2=100, k3=120, k4=180, r=0.04, q=0.01, sigma=0.04, t=12))
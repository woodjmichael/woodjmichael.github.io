# The Value of Forecasting

*The Effect of Building Load Forecast Errors on the Performance of an Optimal Energy Management System  · Michael Wood, Emanuele Ogliari, Sonia Leva · Department of Energy, Politecnico di Milano · **July 2024***

==**Abstract**== — Distributed renewable resources and microgrids will be a crucial technology during the energy transition. Fully utilizing these to reduce consumer electric costs will often necessitate forecasting electric load, required to solve the unit commitment problem. Traditional forecasting methods and also modern machine learning algorithms are often trained and evaluated on mean squared error, which may not be the best choice for designing forecasts that work effectively with a downstream decision maker: an optimal energy management system. This novel work constructs several different forecasts with different error distributions to study the error impact on simulated optimal battery dispatch in a building microgrid. The findings are that forecast error is most important during peak load periods and peak price periods, especially with consumer demand charges in place, and a zero-bias or random Gaussian error distribution is not necessarily advantageous.

**Index terms:** forecasting, optimization, error analysis, energy management, battery dispatch

## Introduction

Energy optimization relies heavily on accurate forecasts of electric load, dynamic prices, and renewable energy generation. From large power systems to small building microgrids, peak load events or sudden drops in solar generation can be mitigated with control actions such as demand response or dispatchable generation such as energy storage. However, depending on the control action, the cost of inaction, and other variables such as market opening and closing times, forecasting is required to anticipate the changes in load or generation, for instance by having enough State of Charge (SOC) in energy storage.

In a forecast-and-optimizer Energy Management System (EMS) approach, errors in forecasts can significantly impact the performance of downstream decision-makers. Therefore this work simulates several statistically diverse forecasts in an optimal EMS to evaluate the effect of forecast error on the system's performance.

### Electric Load Forecasting

Electric load forecasting is likely the oldest forecast in power systems. Recently short-term forecasts, on the order of hours to a few days, have been very important in supporting stable and efficient real-time market and operational decisions such as managing transmission congestion and informing market participants of their day-ahead bidding strategies.

Techniques for load forecasting include traditional statistical methods such as SARIMA, but modern machine learning approaches like recurrent neural networks may improve typical error metrics as in [^v-1] and [^v-2]. Load forecasting errors can be inherent to the model or arise from various exogenous sources, including sudden weather changes, economic activities, and random anomalies in consumer behavior. In [^v-3] authors emphasize the importance of error decomposition, which involves breaking down the total forecast error into systematic and random components, to better understand and mitigate the sources of inaccuracies.

### Solar Power Forecasting

Solar PV can be said to reduce the net load in many power systems because it is almost always dispatched immediately, having a near-zero marginal cost. Therefore a discussion of load forecasting errors should also consider solar PV forecast errors, which are affected by factors such as cloud cover, different types and elevations of clouds, temperature, wind, and electrical or mechanical phenomena in the PV system such as cell degradation and soiling [^v-4].

Statistical methods like ARIMA can be adapted for solar forecasting but often fall short in capturing the high variability. Instead, machine learning techniques, including ensemble methods and hybrid physically informed neural networks have shown improved performance as in [^v-5] and [^v-6].

### Error Analysis and Mitigation

Error analysis involves assessing the forecast accuracy using metrics. Common deterministic forecasts are Mean Absolute Error (MAE), Mean Squared Error (MSE), Mean Absolute Percentage Error (MAPE), and Mean Absolute Scaled Error (MASE), the last of which scales to a simple persistence benchmark. Rather for stochastic methods, metrics are required such as the Prediction Interval Coverage Probability (PICP) and Prediction Interval Normalized Average Width (PINAW). A common problem is forecast bias, the tendency to have a non-zero mean for all forecasted values or just during certain intervals. Large errors are also caused by out-of-sample physical phenomena, such as grid outages or extreme weather events. Extreme magnitude clusters can have a large impact on the EMS performance and be difficult to predict, especially if the events are quite rare [^v-7].

Mitigating forecasting errors involves both improving forecast models and developing strategies to manage uncertainty. Analysis in [^v-8] of the M5 competition results show that the highest performance methods often use ensemble approaches, where multiple models are used to generate a range of possible outcomes, thus providing a measure of the forecast uncertainty. In [^v-9] forecast uncertainty is mitigated with a strategy to minimize the starting SOC of a hot sodium nickel battery. Bayesian deep learning [^v-10] and approaches that consider decision-making under risk may aid the final EMS or decision-maker when the uncertainty is measurable.

This study's novel contribution to the literature is the approach of manually adding disturbances to the perfect forecast to create and study specific error distributions. The methodology is robust due to the use of true measured 1-minute interval electric load, true measured 1-minute solar PV production, a thoroughly validated optimal EMS (ReOpt by the National Renewable Energy Lab) [^v-11], a true retail electric tariff, and two modified tariffs to study the effects of price structures on the results. Simulation code and data are published on GitHub for reproducibility.

The rest of the paper is organized as follows. In Methodology, the approach is described in detail. Next in Case Studies the specific problem and context are explained including data. Next Results are presented and discussed. And finally, Conclusions are drawn including the next steps for future work.

![Fig. 1. Simulation flowchart](img/blog/value-of-forecasting/fig1.png)

![Fig. 2. Site one-line diagram](img/blog/value-of-forecasting/fig2.png)

![Fig. 3. Load time series](img/blog/value-of-forecasting/fig3.png)

## Methodology

The study approach is a series of computer simulations that consist of two steps, graphically depicted in Fig. 1. Each forecast-and-optimize simulation is performed on one year of time series data, solving the unit commitment problem for a behind-the-meter electric load, a co-located solar photovoltaic (PV) array, and a co-located storage battery. The only controllable asset is the storage battery, which can charge or discharge at any time step within its technical limits of maximum power and SOC. The following are some useful definitions:

- Load consumption: $L(i) \in \mathbb{R}^{+}_{0}\ [kW]$
- Solar production: $S(i) \in \mathbb{R}^{+}_{0}\ [kW]$
- Battery charge, discharge: $B_c(i), B_d(i) \in \mathbb{R}^{+}_{0}\ [kW]$
- Battery net: $B(i) \in \mathbb{R} = B_d - B_c$
- Net load: $L_{net} = L - S$
- Site load: $L_{site} = L - S - B$
- True measured value: $y_t(i) \in \mathbb{R}^{+}_{0}$
- Forecasted value: $y_f(i) \in \mathbb{R}^{+}_{0}$
- Error: $\epsilon \in \mathbb{R} = y_f - y_t$
- Time series interval: $\Delta t \in \mathbb{R}^{+}\ [h]$

### Optimizer

The unit commitment problem is solved by a centralized optimizer which is capable of modeling the controllable assets, in this case only the battery. There are two different and important cases to consider:

1. **Perfect Forecasting.** When the perfect load forecast (true measured load) and perfect solar forecast (true measured solar) are simulated, the result is the theoretical optimal battery dispatch for that year of load and solar measurements.
2. **Imperfect Forecasting.** If instead an imperfect load and solar forecast are provided, the result is the optimal battery dispatch as if those forecasts were the true values. In other words, the simulation finds a global minimum of retail electric cost believing the forecasted load and solar to be true. Assuming that the battery dispatch is not modified by the EMS in the presence of information about the true measurements, the imperfect forecasts result in a retail electric cost that is necessarily greater than or equal to the theoretical optimal given perfect forecasting.

#### ReOpt

The optimizer in this study is ReOpt, a techno-economic distributed energy resource (DER) planning tool, which is well-validated in the literature [^v-12]. It performs optimal operation and sizing of DERs, although it is not intended as a real-time optimal EMS. However, to optimally size DERs it must solve the unit commitment problem for one to several dispatchable DERs, which is the central task of an EMS. It does so by constructing and solving a mixed-integer linear program (MILP) which minimizes the life cycle cost of new and existing DERs from the perspective of the behind-the-meter DER owner. Binary decision variables are required, for instance, to prevent the battery from charging and discharging at the same time step.

Depending somewhat on the particular solver used, optimality of the solution is guaranteed for moderate complexity problem formulations due to a convex cost function and continuously differentiable, linear constraints [^v-13]. Some disadvantages of ReOpt are the hourly interval which may contribute to errors relative to a real system ([^v-14]), that forecasts cannot be updating in a rolling horizon manner, and some real-world losses are not considered such as battery heating and cooling.

ReOpt is both free and open source and is written using the JuMP library in the Julia programming language. It can be accessed via an interactive web application, or a web API and Python script as in the case of this study.

### Forecast Construction

Rather than train various traditional and machine learning models to predict a time series, in this work the forecasts are manually manipulated starting from the true time series. In this way, the shape of the forecast error can be controlled and the effect on the EMS performance can be studied.

1. One hypothesis is that errors during peak load periods are especially harmful to the EMS performance, especially when the rate tariff contains a price on peak demand, also called a demand charge.
2. A second hypothesis is that forecast errors during high energy prices are detrimental to EMS performance, especially in the absence of a demand charge.

These hypotheses can be tested by manipulating the original load vector, which is a perfect forecast, with a disturbance that is proportional to the load magnitude, the load magnitude squared, energy prices, or demand prices. Table I summarizes these constructed forecasts in rows 2 through 7, which are referenced as forecasts 2a through 7. Additionally, there is forecast 8 which is a seasonal persistence forecast where the lag value equals one week.

$$
\text{nMAE}\left[\tfrac{kW}{kW}\right] = \frac{1}{N}\sum_{i=1}^{N}\frac{\lvert y_f - y_t \rvert}{\max(y_t)} \tag{1}
$$

A linear scaling factor $k$ is fit and applied separately to each forecast such that the normalized mean absolute error (nMAE) of each forecast is exactly 0.10. The value of 0.10 was determined experimentally to show a good spread of results: with an nMAE too low all the forecasts would be nearly perfect and indistinguishable, and vice versa. The exceptions are that a perfect forecast will have an nMAE of zero, and a seasonal persistence forecast is possibly more interesting without other disturbances since it is already a good benchmark forecast [^v-15]. By forcing all the manipulated forecasts to have the same nMAE, any differences in the EMS performance can be attributed to the shape of the error distribution and not just the magnitude.

Because there are no regression or machine learning models to fit we don't separate the data into train, validation, and test subsets.

![Fig. 4. Error distributions of several forecasts](img/blog/value-of-forecasting/fig4.png)

### Performance Evaluation

A premise of this work is that the utility of a distributed energy forecast should be determined by how much it reduces the final retail electric cost compared to a benchmark. The operational electric cost here is defined as what a customer would pay on a bill, less any fixed charges and particularly difficult-to-model components of the tariff, such as the rolling annual demand charge. Revenue from selling extra solar energy to the grid will be represented as a negative cost. Each timestep in $L_{site}$ belongs to exactly one time-of-use (TOU) period from 1 to $K$. Then each TOU period is assigned an energy buy price, demand charge price, and energy sell price. Equation 2 calculates the dot product of in-TOU-period site loads and prices for each period, as well as the maximum monthly site load for each TOU period, which is multiplied by the TOU period's associated demand charge.

$$
\begin{aligned}
C_{t,m} = \Bigg[ & \sum_{k=1}^{K} p_{d,k,m} \max\left(L^{+}_{site,k,m}\right) \\
& + \sum_{k=1}^{K} \left(p_{e,k,m} L^{+}_{site,k,m} \Delta t\right) \\
& + \sum_{k=1}^{K} \left(p_{r,k,m} L^{-}_{site,k,m} \Delta t\right) \Bigg]
\end{aligned} \tag{2}
$$

where:

- $L^{+}_{site,k,m}(i) \geq 0$ and $L^{-}_{site,k,m}(i) \leq 0 \;\; \forall\, i$
- $k$: TOU period
- $K$: total TOU periods
- $m$: month
- $C_{t,m} \in \mathbb{R}^{+}\ [\$]$: total monthly retail electric cost
- $p_{x,k,m} \in \mathbb{R}^{+}\ [\$/kW]$ or $[\$/kWh]$: price for TOU $k$
- $x \in \{e: \text{energy},\ d: \text{demand},\ r: \text{revenue},\ t: \text{total}\}$

The two benchmarks in Table I are forecast 1, the perfect forecast, and forecast 9, a solar-only benchmark, which has no battery. With no controllable DERs there are no decision variables and no forecasting to be done. The perfect forecast is a theoretical optimal (lowest cost) that can't be exceeded. The solar-only case should represent a low benchmark: an optimal EMS controlling a battery should be able to perform better than if the battery wasn't there at all.

**Table I.** Forecasts and solar-only benchmark

| Forecast | Note | Definition | nMAE |
|---|---|---|---|
| 1 Perfect | Benchmark | $y_{perfect} = y_t$ | 0.0 |
| 2a Constant+ | | $y_f = y_t + k$ | 0.1 |
| 2b Constant- | | $y_f = y_t - k$ | 0.1 |
| 3a Linear+ | | $y_f = y_t + k y_t$ | 0.1 |
| 3b Linear- | | $y_f = y_t - k y_t$ | 0.1 |
| 4a Quad+ | | $y_f = y_t + k y_t^2$ | 0.1 |
| 4b Quad- | | $y_f = y_t - k y_t^2$ | 0.1 |
| 5a Energy+ | Prices | $y_f = y_t + k p_e$ | 0.1 |
| 5b Energy- | Prices | $y_f = y_t - k p_e$ | 0.1 |
| 6a Demand+ | Prices | $y_f = y_t + k p_d$ | 0.1 |
| 6b Demand- | Prices | $y_f = y_t - k p_d$ | 0.1 |
| 7 Random | Gaussian | $y_f = y_t + X$ | 0.1 |
| 8 Persist | 7 day | $y_{persist} = y_t(i - 168)$ | 0.033 |
| 9 Solar Only | Benchmark | No forecast | n/a |

$$
P(C_x)\,[\%] = \frac{C_x - C_{x,perfect}}{C_{x,solar\text{-}only} - C_{x,perfect}} \times 100\% \tag{3}
$$

where:

- $C_x$ = cost of forecast to be evaluated [\$]
- $C_{x,perfect}$ = cost of perfect forecast [\$]
- $C_{x,solar\text{-}only}$ = cost of solar-only benchmark [\$]
- $x \in \{e: \text{energy},\ d: \text{demand},\ r: \text{revenue},\ t: \text{total}\}$

These two book-end benchmarks suggest a normalized performance metric where a sample cost value $C$ lies in the range between the perfect forecast (1) and solar-only benchmark (9). This "performance" $P$ takes a value of 0% when the forecast cost is equal to the solar-only benchmark and a value of 100% when the forecast cost equals the theoretical optimal.

## Case Studies

Three case studies are built on the same building load data (Fig. 3) and are presented in Table III, each with a different tariff structure but all with the same forecasts, benchmarks, and simulated DERs and site. The base tariff in Table II is only slightly simplified compared to the in vivo one, due to limitations of ReOpt in including a rolling annual demand charge on the cost function. This would only add marginally to the demand cost: 0.056 \$/kW compared to 11 and 13 \$/kW for Winter and Spring, respectively. In the second case study all demand charges are zeroed to see how errors affect the EMS in two very different objective functions: the first with a strong incentive to shave peaks, and the second not. In the third case study the demand charges are left intact but instead of a fixed solar sellback price of 0.05 \$/kWh, the California NEM3.0 price is used, which is a time-varying price based on the wholesale market price. Due to the famous duck curve and the need for late summer evening generation, prices in NEM3.0 can reach over 3 \$/kWh.

**Table II.** Retail electric tariff

| Period | Hours | Buy prices (Jun 1 – Sep 30) | Buy prices (Oct 1 – May 31) | Sell price (all months) |
|---|---|---|---|---|
| Off-peak | 0:00–9:00, 21:00–0:00 | 0.056 \$/kW | 0.056 \$/kW | 0.050 \$/kWh |
| Peak | 9:00–21:00 | 0.075 \$/kWh, 13 \$/kW | 0.070 \$/kWh, 11 \$/kW | 0.050 \$/kWh |

**Table III.** Case studies

| | Tariff | Modifications |
|---|---|---|
| CS1 | Retail Electric Tariff (Table II) | |
| CS2 | Retail Electric Tariff (Table II) | All \$/kW prices = 0 |
| CS3 | Retail Electric Tariff (Table II) | Sell price = CA NEM3.0 |

In all three case studies, only the load forecast is manipulated according to Table I. Since solar PV has zero marginal cost it is always dispatched except for technical reasons for curtailment. Therefore the unit commitment problem can be reframed not as dispatching solar PV and storage to minimize the cost of electricity incurred by the load $L_{native}$, but instead as dispatching storage to minimize the cost of net load $L_{net} = L_{native} - S$. Now a positive error in the load forecast is identical to a negative error in the solar forecast, and vice versa. Furthermore, the combination of a positive load error and negative solar error can be reframed as the combined magnitude error in the net load.

The nMAE of all forecasts is equal to 0.10 except for the perfect forecast which is 0, seasonal persistence which is 0.033, and the solar-only benchmark which has no forecast.

The site in the case studies is a medium-sized municipal building in northern Wisconsin, USA. The site has previously installed solar PV and energy meters which capture 1-minute time series data. For the purpose of this study, the battery and EMS are just abstractions. The simulations should somewhat accurately model power flows and battery charge and discharge of the site in Fig. 2. Conductor and transformer losses are estimated as a constant loss percentage, and real power reduction due to fluctuating power factors is not considered.

## Results

The error distributions in Fig. 4 reflect the intention to have different positive and negative forecast biases and to cluster the errors near peak values. In the 2a and 2b Constant forecasts, the errors take a single positive or negative value to the constant positive or negative offset (not shown in the image).

![Fig. 5. Case study 1 performance](img/blog/value-of-forecasting/fig5.png)

The final calculated costs for case study 1 in Fig. 5 (sorted in order of increasing $P_{C_t}$) show that demand cost $P_{C_d}$ is a good predictor of total cost. In fact, the Pearson correlation between the two is 0.94, whereas energy cost $P_{C_e}$ only correlates at 0.74 and revenue $P_{R_e}$ is uncorrelated at 0.14. The Constant and Energy price forecasts are likely the best performing because both have fairly evenly distributed errors throughout the day, whereas Linear, Demand, and Quadratic forecasts focus the errors around load peaks or high demand prices.

An unexpected finding is that the worst-performing constructed forecast for a non-zero power price is the Random Gaussian disturbance ($P_{C_d}$ of 34% in Table IV). This is due to the forecast not predicting many of the peak load events, any of which can set a fairly high peak of the month and therefore a high demand charge $C_d$ of the month. By comparison, the best-performing forecasts for $P_{C_d}$ (Constant +/-, Energy +/-, and Demand-) are those with the most constant error distributions in time, meaning that the forecasts temporally predict peaks well but not the magnitude. It's apparent from studying Fig. 6 that the peak power is reduced (comparing Solar only to Perfect) by about 10 kW in winter and 20-30 kW in summer, which are not large values compared to the 100 kW 200 kWh battery simulated. The battery therefore has some buffer, or margin, available to effectively shave peaks as long as it is dispatched at 10-30 kW for a period that envelopes the true peak. This is to say that detecting the exact peak magnitude is not crucial to near-optimal demand charge reduction at this operating point.

![Fig. 6. Case study 1 monthly peaks](img/blog/value-of-forecasting/fig6.png)

This is confirmed by case study 3 results, also deriving from a demand charge tariff, in Table IV where the Random forecast is again the worst performer. Both case studies 1 and 3 have the same four forecasts near or above 90%: 2b Constant-, 2a Constant+, 5b Energy-, and 3b Linear-. Both case studies also have similar low performers: Random, Persist, and 6b Demand-, and in both forecasts the positive and negative bias forecasts don't show obvious trends.

In case study 2 there is no demand charge, and now the energy cost $P_{C_e}$ correlates with the total cost at 0.92. Without the demand charge, a forecast with errors concentrated around high demand prices should be relatively error-free during the other times of the day, and indeed the two best performing models are 6a and 6b Demand+ and Demand-. Persist performs above 90% for the first time and Random is 79%, suggesting both of those error shapes are harmful to peak shaving.

**Table IV.** Case studies 1–3: forecasts vs performance (%)

| Forecast | CS1 $P_{C_e}$ | CS1 $P_{C_d}$ | CS1 $P_{R_e}$ | CS1 $P_{C_t}$ | CS2 $P_{C_e}$ | CS2 $P_{R_e}$ | CS2 $P_{C_t}$ | CS3 $P_{C_e}$ | CS3 $P_{C_d}$ | CS3 $P_{R_e}$ | CS3 $P_{C_t}$ |
|---|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|--:|
| 1 Perfect | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| 2a Constant+ | 65 | 100 | -21 | **93** | 54 | -49 | 76 | 65 | 100 | -23 | **89** |
| 2b Constant- | 85 | 100 | 93 | **94** | 85 | 93 | 84 | 85 | 100 | 92 | **94** |
| 3a Linear+ | 66 | 89 | -18 | 87 | 55 | -45 | 77 | 66 | 89 | -19 | 82 |
| 3b Linear- | 84 | 93 | 94 | 89 | 84 | 94 | 82 | 84 | 93 | 93 | **89** |
| 4a Quad+ | 67 | 76 | -12 | 79 | 58 | -36 | 78 | 67 | 76 | -12 | 75 |
| 4b Quad- | 79 | 78 | 95 | 77 | 79 | 95 | 75 | 79 | 78 | 94 | 78 |
| 5a Energy+ | 59 | 100 | -35 | **92** | 44 | -75 | 69 | 59 | 100 | -37 | 87 |
| 5b Energy- | 78 | 100 | 93 | 90 | 78 | 93 | 75 | 78 | 100 | 92 | **90** |
| 6a Demand+ | 48 | 100 | -53 | 88 | 100 | 100 | **100** | 48 | 100 | -57 | 82 |
| 6b Demand- | 38 | 99 | 94 | 70 | 100 | 100 | **100** | 37 | 99 | 89 | 70 |
| 7 Random | 71 | 34 | 22 | 53 | 67 | 10 | 79 | 73 | 21 | 25 | 45 |
| 8 Persist | 90 | 55 | 73 | 70 | 87 | 65 | **92** | 90 | 55 | 73 | 70 |
| 9 Solar | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

## Conclusions

Analyzing and mitigating errors in electric load and solar forecasts are crucial for optimizing energy systems because of the decision maker downstream of the forecast. The initial investigation has discovered that several different load forecasts with identical nMAE can have extremely different performances in a simulated EMS. Advances in machine learning, synthetic data, and transfer learning offer promising improvements in forecast accuracy. However ongoing research is essential to develop the right forecasts and not generic ones, especially regarding peak shaving and peak load forecasting. An important finding is that a random Gaussian error distribution performs very poorly for a non-zero power price, suggesting that regression parameter fitting to minimize error in this way may suffer relative to other training or forecast methods.

The application of this work is in designing better forecasts for EMS operations. Whereas fitting SARIMA according to MSE could be effective in predicting day-ahead market prices, this study shows that a custom loss function should be used that emphasizes error reduction around peaks. Also, a given forecast with a higher statistical metric (such as MAE) might be preferable if the errors are more temporally constant, even if there is non-zero bias.

Some limitations of the study are: not including typical forecast models like regression or neural networks, not separately considering load and forecasting errors, using a single battery capacity, and not using a rolling horizon approach. Therefore future work will include various trained load and solar forecast models and a complete rolling-horizon optimal EMS. Future forecasting efforts will use tools like custom loss functions, Kalman filtering, and decision-making under risk approaches to tune the forecast in the direction that is optimal for the EMS to reduce costs, as well as investigate the role of load vs solar forecast errors. Finally, the cost of carbon should be considered in a multi-objective optimization in addition to economic cost.

**Funding:** This study was carried out in MESSI – Management Energy Systems for Smart Islands project, within the PRIN PROGETTI DI RICERCA DI RILEVANTE INTERESSE NAZIONALE – Bando 2022 and received funding from the European Union Next-GenerationEU (PIANO NAZIONALE DI RIPRESA E RESILIENZA – PNRR MISSIONE 4 COMPONENTE 2, INVESTIMENTO 1.1 – D.D. n. 104 del 02/02/2022, 2022HMYX2C). This manuscript reflects only the authors' views and opinions, neither the European Union nor the European Commission can be considered responsible for them.

## References

[^v-1]: M. Wood, E. Ogliari, A. Nespoli, T. Simpkins, and S. Leva, "Day ahead electric load forecast: A comprehensive lstm-emd methodology and several diverse case studies," *Forecasting*, vol. 5, no. 1, pp. 297–314, 2023.
[^v-2]: S. Matrone, E. Ogliari, A. Nespoli, and S. Leva, "Electric vehicle supply equipment day-ahead power forecast based on deep learning and the attention mechanism," *IEEE Transactions on Intelligent Transportation Systems*, 2024.
[^v-3]: T. Hong, P. Pinson, S. Fan, H. Zareipour, A. Troccoli, and R. J. Hyndman, "Probabilistic energy forecasting: Global energy forecasting competition 2014 and beyond," pp. 896–913, 2016.
[^v-4]: S. Leva, A. Dolara, F. Grimaccia, M. Mussetta, and E. Ogliari, "Analysis and validation of 24 hours ahead neural network forecasting of photovoltaic output power," *Mathematics and Computers in Simulation*, vol. 131, pp. 88–100, 2017.
[^v-5]: D. Yang, J. Kleissl, C. A. Gueymard, H. T. Pedro, and C. F. Coimbra, "History and trends in solar irradiance and pv power forecasting: A preliminary assessment and review using text mining," *Solar Energy*, vol. 168, pp. 60–101, 2018.
[^v-6]: N. Matera, M. Longo, and S. Leva, "Time-dependent photovoltaic performance assessment on a global scale using artificial neural networks," *Sustainable Energy, Grids and Networks*, vol. 38, p. 101337, 2024.
[^v-7]: P. Cirillo and N. N. Taleb, "Tail risk of contagious diseases," *Nature Physics*, vol. 16, no. 6, pp. 606–613, 2020.
[^v-8]: S. Makridakis, E. Spiliotis, and V. Assimakopoulos, "Predicting/hypothesizing the findings of the m5 competition," *International Journal of Forecasting*, vol. 38, no. 4, pp. 1337–1345, 2022.
[^v-9]: S. Grillo, M. Marinelli, S. Massucco, and F. Silvestro, "Optimal management strategy of a battery-based storage system to improve renewable energy integration in distribution networks," *IEEE Transactions on Smart Grid*, vol. 3, no. 2, pp. 950–958, 2012.
[^v-10]: M. Sun, T. Zhang, Y. Wang, G. Strbac, and C. Kang, "Using bayesian deep learning to capture uncertainty for residential net load forecasting," *IEEE Transactions on Power Systems*, vol. 35, no. 1, pp. 188–201, 2019.
[^v-11]: T. Simpkins, D. Cutler, K. Anderson, D. Olis, E. Elgqvist, M. Callahan, and A. Walker, *REopt: a platform for energy system integration and optimization*. American Society of Mechanical Engineers, 2014, vol. 45875.
[^v-12]: S. Mishra, J. Pohl, N. Laws, D. Cutler, T. Kwasnik, W. Becker, A. Zolan, K. Anderson, D. Olis, and E. Elgqvist, "Computational framework for behind-the-meter der techno-economic modeling and optimization: Reopt lite," *Energy Systems*, vol. 13, no. 2, pp. 509–537, 2022.
[^v-13]: O. Ogunmodede, K. Anderson, D. Cutler, and A. Newman, "Optimizing design and dispatch of a renewable energy system," *Applied Energy*, vol. 287, p. 116527, 2021.
[^v-14]: O. Omoyele, S. Matrone, M. Hoffmann, E. Ogliari, J. M. Weinand, S. Leva, and D. Stolten, "Impact of temporal resolution on the design and reliability of residential energy systems," *Energy and Buildings*, p. 114411, 2024.
[^v-15]: R. J. Hyndman et al., "Another look at forecast-accuracy metrics for intermittent demand," *Foresight: The International Journal of Applied Forecasting*, vol. 4, no. 4, pp. 43–46, 2006.


# Thesis Introduction

*PhD Thesis · Michael Wood · Politecnico di Milano · **Oct 2025***

> It is difficult to make predictions, especially about the future.
>
> — *Karl Kristian Steincke , Danish Politician, 1948*

## Objective

The driving question precipitating this research came from the industry sponsor, muGrid Analytics based in Colorado, USA, whose core competency is techno-economic optimization of the design and operation of renewable energy resources.

muGrid Analytics has more than a decade of experience in this arena, beginning with CTO Dr. Travis Simpkins’ primary role in developing the National Renewable Energy Laboratory (NREL) ReOpt renewable energy optimization tool in [^t1-1]. Since then muGrid has performed techno-economic analysis of dozens of microgrid projects, and played key roles in developing fully functional systems such as:

- 120 kWp solar, 125 kWh battery, and 200 kVA generator municipal building microgrid (WI, USA)

- 230 kWh battery storage for a waste-water treatment facility (CO, USA)

- 300 kWp solar photovoltaic (PV) and 220 kWh battery plant for an airport (IA, USA)

- Major telecom corporation energy management pilot (CA, USA)

Each one of these behind-the-meter (BTM) projects leverages the company’s proprietary Redcloud optimal energy management system (EMS), combining electric load, renewable energy generation, and dispatchable battery storage to minimize the site’s cost of energy. Taking the perspective of the energy consumer, muGrid’s task is to perform optimal (1) design and (2) operation of the combined non-dispatchable renewable and energy storage resources. By thoroughly understanding how the consumer pays for energy and modeling how different actions like battery charge and discharge affect cost, muGrid can plan and execute a dispatch strategy.

A general approach to mathematically developing a dispatch strategy is Model Predictive Control (MPC), especially when there is future uncertainty in certain state variable. is is generally the case when the consumer’s cost of energy depends on the alignment of high consumption and high prices, and at least one of the two cannot be known perfectly in advance. In these cases the EMS should forecast electric load, renewable generation (if any), and prices (if they are variable). Due to uncertainty in the forecast, the actual operation usually falls short of the optimal operation, as if the future load, generation, and prices were known perfectly in advance. It’s even possible to operate dispatchable resources worse than a simple do-nothing case, causing a energy cost increase to the consumer rather than reduction.

Of the three typical quantities to be forecasted - solar PV production, retail prices, and electric load - electric load was identified as a blocking problem. Solar PV prediction is relatively well researched in the literature, see Table 1.1, and there are several good commercially available forecasters like SolCast. Retail prices often don’t need a sophisticated forecast model, while the prices may vary daily according to time of use (TOU), the price values are constant for months or years at a time when there will be relatively small step changes. Electric load, however, has been studied less as the building scale, where muGrid does most of its work, and there are few commercial products available.

**Table 1.1.** Solar and load forecasting publication counts

| **Topic Area** | **Topic Keywords$^{1}$** | **Count** |
| --- | --- | --- |
| Solar Power | `("solar") AND ("power" OR "photovoltaic" OR "pv")` | 19,977 |
| Electric Load | `("electric" OR "electricity") AND` | 50,179 |
|  | `("load" OR "consumption" OR "usage" OR "demand")` |  |
| Building Electric Load | `("building" OR "facility" OR "residential") AND` | 7,934 |
|  | `("electric" OR "electricity") AND` |  |
|  | `("load" OR "consumption" OR "usage")` |  |

$^{1}$(Each search combines keywords in Topic Keywords with the following forecasting keywords: `"forecasting" OR "forecast" OR "forecaster" OR "prediction" OR "predictor"`

For these reasons, muGrid would benefit substantially from excellent building-scale load forecasting. Therefore, the research objective is defined here as:

## Organization and Contributions

The following thesis is based on the cumulative work during my 4-year Executive PhD at Politecnico di Milano. Much of that work has been published or is accepted to be published in academic journals, conference proceedings, and a book chapter. Some text is modified, removed, or added so that the explanation of the problem, research path, and solution is cohesive and self-complete. The published and in press contributions to the academic literature are cited here:

- **Introduction (Background)** The motivation for distributed renewable energy is explained, leading to the problem of controlling dispatchable resources like batteries and electric vehicles. Concepts like net load and flexibility are introduced. A few examples are provided to demystify the topic somewhat. This chapter uses material from our forthcoming book chapter *Strategies for Hybrid Renewable Energy Sources Integration in Smart Grids and Microgrids* [^t1-2] which will be published with the Institute of Engineering and Technology.

- **Chapter 2 - Considering the Decision Maker** This chapter studies the distributed energy dispatch problem so that we can better understand how forecasting is involved and therefore make better forecasts. First, the simulation case study **Load Peak Shaving With Bifacial Solar PV** (based on [^t1-3]) explores the interaction between solar PV, battery storage, and an optimal EMS with perfect foresight. Then in **Value of Forecasting** (based on [^t1-4]) a more general and abstract approach looks at the final performance of an EMS is depending not just on the average magnitude of forecast errors, but on the distribution in time. Other contributions not integrated here are a fuzzy-logic based EMS in [^t1-5] and a bifacial solar PV case study in agriculture [^t1-6].

- **Chapter 3 - Making Better Forecasts: ELBA** Here several load forecast algorithms are developed, considering the state of the art and dynamics between forecaster and EMS decision maker. **Seasonal Persistence** (SP) is introduced and proposed as a benchmark that all electric consumption forecasts should be evaluated against. With **LSTM-EMD Day Ahead Load Forecast** (based on [^t1-7]) a novel, empirical mode decomposition (EMD) and long short-term memory (LSTM) network load forecasting methodology is proposed and tested on several diverse data sets, achieving good results. Then the method is expanded in **ELBA Forecaster: EMD-LSTM with Bayesian inference and Attention**, combining many successful approaches and achieving the best performance in most scenarios. Lastly the ELBA method is compared against the SARIMAX (seasonal autoregressive integrated moving average with exogenous features) method and a probabilistic forecaster in **Peak Load Forecasting** (based on [^t1-8]), talking the important sub-problem of forecasting peak load magnitude and time of day.

- **Chapter 4 - Microgrid Simulations and Testing** First in **Experiment Methodology** the developed methods are tested first with controlled experiment *in vitro* offline computer simulations and then validated with *in vivo* online experimental tests. To confidently demonstrate a given method’s performance we perform a controlled experiment involving a control (the benchmark method) and the variable (the a given forecaster, such as ELBA). The experiment methodology and LSTM-EMD forecaster were first implemented in [^t1-9]. In **Case Study** the Politecnico di Milano grid-connected microgrid lab *MG2Lab* is used to perform both offline simulations and online tests using rooftop solar PV, a Li-ion battery rack, microgrid controller, and a perfectly programmable load called the back-to-back converter. In **Results** we see the performance of the ELBA forecaster as described in the Case Study.

- **Conclusions** The findings of this work are discussed, in particular the efficacy and online microgrid testing of the novel ELBA forecaster, as well as practical considerations for successful integration with the muGrid Redcloud EMS for offline simulations and online operation. Included is some general discussion of successful and less successful methods, which can optionally be included in the ELBA ensemble. Next steps on both the academic and practical fronts are proposed, especially considering the rate of new innovation in generative artificial intelligence (AI) and foundational models.

- **Appendices** During this research, which began before the truly groundbreaking version 3 of the generative pretrained transformer (GPT), or GPT-3, an entire new field of machine learning (ML) has been developed, typically called generative AI. These new models achieve a scale of parameters, training data, and training cost that was previously thought impossible. While this work opts to stay the course and invest in more manageable and cost effective ML and statistical methods, these new large language, large reasoning, and*foundational* models are investigated and one in particular is tested, **AutoTS**, which won the 2023 M6 forecasting competition for portfolio management performance.

## Use of Generative AI in This Work

The novel forecaster model structures and algorithms presented here as my innovations are entirely my own. No results, conclusions, figures, tables, or analyses were generated by AI.

For rendering small sections of code which are difficult to remember or time consuming to lookup, models such as GPT-3.5, GPT-o4, and ClaudeSonnet-3.5 were very useful. In particular, Gemini 2.5 Pro was very useful in managing LaTeX tables for this document. However, the novel model structures and algorithms presented here as my innovations are entirely my own, while also leveraging traditional and online publications for inspiration and problem solving. No figures, results, analyses or subsequent conclusions were generated by AI.

During literature reviews, models including GPT-o3 Deep Research and Gemini 2.5 Pro Deep Research have been useful as an advanced search engine for relevant scientific articles. I always personally verify citations and key claims. In a very recent work [^t1-10] the authors determined that literature reviews generated by the closed source Claude3.5-Sonnet and open source Qwen-7b/72b-Instruct large language models (LLMs) match or surpass the quality of researcher-generated reviews, and the rate of hallucinated sources can be kept to less than 0.5% with 95% confidence.

## Code and Data

Most of the code and data used in this research are available online at my GitHub: <https://github.com/woodjmichael>. Questions about exactly how certain models are built or how different forecasts are performed may be answered in the `readme.md` file of the repository, or of course in the code itself. The LaTeX code and template for this document are also available on GitHub.

## Navigating the PDF

This document was created in LaTeX with the `hyperref` package such that references to citations, figures, tables, and other sections are clickable links. In most non-browser PDF viewers you will then be able to type `Alt + ←` (hold `Alt`, then press left arrow) to return to the clicked-link. In a few PDF viewers simply hovering over the reference will show a pop-up bubble with the referenced part of the text. Typically the table of contents can also be found by expanding the left bar of most PDF viewers. This should help with quickly viewing references, acronyms, or definitions, and then returning to the text.

## Background - The Energy Management Problem

Over the past several decades, the global energy landscape has transformed dramatically, driven by factors such as industrialization, urbanization, and technological advancement. Figure 1.1 shows how electricity consumption has nearly tripled from 1990 to 2025, and the World Economic Forum estimates that in 2025 more than a third of the world’s electric production will come from renewables [^t1-11].

![World electric consumption](img/blog/thesis/ch1/world-electric-consumption-graph.png)
**Figure 1.1.** World electric consumption [^t1-11]

Currently, fossil fuels such as coal, oil, and natural gas provide over 70% [^t1-12] of the world’s electricity. However, these resources are depleting rapidly, raising concerns about long-term energy security and stability. Furthermore, the extraction, transportation, and combustion of fossil fuels contribute significantly to environmental pollution, including the emission of greenhouse gases (GHGs) like carbon dioxide ($CO_{2}$), which are major drivers of global climate change. The reliance on these carbon-intensive resources is unsustainable and is increasingly recognized as a contributor to adverse environmental impacts, such as air pollution, habitat destruction, and global warming.

The environmental consequences of fossil fuel dependence have prompted calls for a transition to cleaner, more sustainable energy sources. Addressing the supply-demand gap solely through conventional resources is neither feasible nor desirable given the negative environmental and social impacts. This situation has spurred interest in renewable energy solutions, which promise to reduce dependence on fossil fuels while addressing growing energy needs. Renewable energy sources such as wind, solar, hydro, and biomass, are being explored as viable alternatives, not only to meet the increasing energy demand but also to support a more sustainable, resilient, and decentralized power generation model.

According to the International Energy Agency in [^t1-13], global renewable electricity generation is forecast to climb to over 17,000 TWh (60 EJ) by 2030, representing an increase of almost 90% from 2023. By that time, renewable energy sources are expected to account for 46% of global electricity generation, with wind and solar PV contributing significantly, together making up 30% of the total.

However, the adoption of renewable energy sources in large extent comes with its own set of concerns. Renewables such as solar, wind, and hydroelectric power, are inherently intermittent, meaning their energy production can fluctuate significantly minute-to-minute and day-to-day depending on environmental conditions. This intermittency presents a challenge for grid stability, as electricity demand must be matched by supply in real time [^t1-14][^t1-15]. Unlike traditional fossil fuel power plants, which can adjust output on demand, renewable sources cannot be precisely dispatched to meet immediate needs. Consequently, integrating renewables into the grid requires careful planning, including the use of energy storage systems (like batteries) and complementary technologies (like flexible load management and demand response) to balance supply and demand. Excess renewable production must sometimes be curtailed, meaning not produced. Addressing intermittency is essential to increasing the reliability and scalability of renewable energy, ensuring that it can contribute consistently to a stable, sustainable energy grid [^t1-16].

### Distributed renewable energy

A major consequence of a high percentage of renewable energy is the intermittency of production. This can cause disturbances on the order of milliseconds and seconds due to a reduction in inertia, challenging ramp rate problems for tertiary energy reserve and balancing markets, and a steep reduction in certain market prices due to the zero marginal cost of renewable plants. One solution space is energy storage, such as chemical batteries, which can act as buffers between moments of energy over supply and under supply [^t1-17]. Pumped hydro storage is another option, where excess solar or wind power is used to pump water to a higher elevation [^t1-18], releasing it to generate power during periods of low renewable output. This setup provides a reserve of stored energy that can be dispatched when needed.

#### Operation

There is an operational decision to be made about when to charge and discharge, since energy storage is a controllable resource. And with any decision making process associated with a cost, the concept of optimization of the decision making process is quickly broached. Traditionally energy storage is dispatched according to simple rules, for a BTM plant that could be solar self consumption: charge when solar is greater than load, discharge when solar is less than load. Or, a front-of-meter scenario 2 hour energy capacity battery might discharge in the most expensive two hours of the day ahead market and charge in the cheapest two, as long as the price spread is above some threshold, namely the degradation cost of cycling the battery. However, these heuristic algorithms often severely under utilize the storage. This can be thought of as a monetary cost to the storage asset owner, but also as an ineffective use of the embodied GHG emissions of the battery.

**Design.**

However, there is also design decision to be made which affects the operational decisions, namely the technology type and size of each asset. In fact, the optimal design or sizing depends on the operational strategy: for example an optimal load peak shaving strategy will require a much smaller battery than a heuristic one. This work largely focuses on the operational dispatch portion of the energy management problem. But the larger life cycle assessment and optimal selection of technology and capacity is non-trivial, even for only a few assets, especially when considering non-monetary costs like carbon emissions.

**Smart grids and Microgrids.**

Renewable energy smart grids and microgrids with a mixture of intermittent renewable generation and dispatchable energy storage, like batteries or fuel cells, present significant challenges for reliable and efficient operation. The different technologies each have their different dynamics, advantageous, failure modes, and requirements. The availability of solar radiation and primary wind power cause these sources to be intermittent producers, leading to challenges in maintaining a consistent power supply. Effective management of this variability requires advanced control systems to synchronize between sources, balance supply with demand, and efficiently manage storage and energy dispatch [^t1-19].

Smart grids are, by definition, energy networks where prosumers, electric transportation, distributed energy resources, and communications are integral and interactive components, as in the case of active distribution networks interfaced with transmission systems [^t1-20]. Microgrids, on the other hand, characterized as the building blocks of smart grids are perhaps the most promising, novel network structure. They are localized and self-contained energy systems that can operate independently of the main power grid (islanded or off-grid mode) or as a controllable entity connected to the main power grid (grid-connected mode). It consists of distributed energy resources (DERs), such as solar PV plant, wind turbines, storage systems such as batteries and conventional generators, all integrated and controlled by advanced software tools and communication technologies. Microgrids can serve a small energy community, a building complex or even a single home, and can operate in islanded mode or in parallel with the main power grid. They are often designed to reduce energy costs, increase resilience, and reduce carbon emissions of buildings or communities [^t1-21].

The organization of microgrids is based on the control capabilities over the network operation offered by the increasing penetration of distributed generators including micro-generators, such as micro-turbines, fuel cells, and PV arrays, together with storage devices, such as flywheels, energy capacitors and batteries and dispatchable loads, such as electric vehicle (EV) charging, at the distribution level.

### Examples of Microgrids and Smart Grids

This section presents real-world examples of microgrids solving a particular energy management problem. In each case there are controllable energy resources and a microgrid controller, collecting information and making decisions to minimize a cost function. Each microgrid operates in grid-connected mode, buying and selling energy from the grid as necessary. Only during a larger grid outage will the microgrid begin islanded operation, and typically reconnect to the distribution grid as soon as it is back online.

#### MG2lab (Politecnico di Milano)

The MultiGood MicroGridLAB (MG2Lab), based at the Department of Energy at Politecnico di Milano in Milan, Italy, is an advanced low-voltage experimental setup operative since 2018. This facility serves as a cutting-edge testbed for the exploration and development of innovative energy management strategies and technologies. The MG2Lab consists of three power centers that function as local hubs for power distribution and control. These centers facilitate electrical and logical connectivity among MG2Lab assets, simulate the electrical effects of extended distribution lines, and enable seamless connection and disconnection from the main grid. Real-time management of the microgrid is handled by a programmable logic controller (PLC) based on the deployed EMS under research. The setup supports a variety of loads that replicate future applications for microgrids, including electricity, heating, cooling, desalination, and electric mobility such as e-bikes and electric vehicles (EVs). The MG2Lab serves as a versatile platform for a wide range of experimental studies, the experimental setup is ideal for testing EMS advancements, AI-based load/renewable energy source forecasting, and innovative energy components.

The current MG2Lab layout, shown in Figure 1.2, includes a limited 100 kW grid connection, allowing both the withdrawal and injection of electricity. It features three non-dispatchable PV arrays with capacities of 23 kW, 23 kW, and 25 kWp, and two lithium-ion battery energy storage systems (BESS) each with a storage capacity of 68.75 kWh. The programmable load is achieved using a back-to-back converter. This setup was employed to investigate the impact of forecast accuracy on the operational costs of an EV charging station integrated with solar PV and stationary battery energy storage [^t1-9]. This study used a rolling horizon approach for optimal energy management, leveraging a mixed-integer linear program (MILP) first layer scheduler informed by forecasts of EV load and PV generation. Then LSTM with the addition of an attention layer [^t1-22] was employed, benchmarked with a persistence model, to predict EV demand, while PV forecasts were generated using an artificial neural network (ANN) variant, the physical hybrid ANN (PHANN) [^t1-23]. The energy management system was validated on the MG2Lab.

![Schematic of the MG2lab](img/blog/thesis/ch1/mg2lab-ems.png)
**Figure 1.2.** Schematic of the MG2lab

#### Poligrid (Politecnico di Milano)

The PoliGrid project at the Politecnico di Milano was designed to ensure greater reliability of the electrical supply across the Leonardo-Bassini-Bonardi-Golgi campus. This advanced multi-energy system not only fulfills the campus’s energy needs but also enables the delivery of flexibility services to the public distribution network. The microgrid also offers valuable opportunities for research, making it suitable as both an in *vitro* and in *vivo* case study.

The campus is composed of an internal medium-voltage grid (23 kV) that provides approximately 15 GWh of electricity annually, with peak summer demand reaching 4 MW. The grid integrates multiple solar PV installations spread across various buildings, collectively generating over 1 MW of power, as well as a 2 MW cogeneration plant. The cogeneration system efficiently produces electric and thermal energy, with the latter feeding a 2-kilometer district heating network serving the campus, allowing reducing the carbon footprint while meeting its energy requirements. The facility includes two 6 MW industrial boilers, an absorption chiller that delivers 1.4 MW of cooling using excess heat from the cogeneration engine. Since 2015, significant efforts have been made to modernize the campus energy infrastructure, with 11 photovoltaic systems already installed, providing a total output of 1 MW. A robust fiber optic communication network extends across the entire campus, enabling real-time monitoring and management of energy flows. It supports dynamic load balancing, intentional islanding capabilities, and seamless reconnection to the national grid. The schematic in Figure 1.3 shows the location of all the components of the microgrid.

Since 2023, the integration of a Central Plant Controller in compliance has further enhanced the grid’s flexibility. The PoliGrid thus serves as a real-world testing platform for innovative energy management solutions, supporting the integration of intermittent renewable resources while ensuring efficiency, reliability, and alignment with decarbonization goals.

![Schematic of the Poligrid microgrid](img/blog/thesis/ch1/scheme-small.png)
**Figure 1.3.** Schematic of the Poligrid microgrid

The advanced load management solution described in [^t1-24], utilizing components from Schweitzer Engineering Laboratories, enhances the system’s ability to address network emergencies while maintaining high service quality for the local network. This solution also enables the Campus to participate in the Italian Ancillary Services Market as a virtual unit and perform demand response (DR). Ancillary services refer to the additional functions and support activities that maintain the reliability, stability, and quality of an electrical power system. These services are essential for the smooth operation of the grid, ensuring that electricity is delivered consistently and efficiently to end-user.

In case of disconnection from the main grid, two relays equipped with synchro-check open the two main switches, and prevent their re-closing when an external network is detected. The synchro-check equipment ensures that the system can properly detect grid disconnection and transition to islanding mode, which is a form of black start capability. In islanding mode, the combined heat and power (CHP) plant controls frequency and voltage to maintain stability. If demand exceeds supply, a load shedding mechanism disconnects certain loads, and once capacity allows, these loads are gradually reconnected, supporting grid balancing. If demand exceeds supply, a load shedding mechanism disconnects certain loads, and once capacity allows, these loads are gradually reconnected, supporting grid balancing.

#### Bayfield County Jail and Courthouse (muGrid Analytics)

The Bayfield County Jail and Courthouse microgrid, in Washburn, Wisconsin, USA, is an innovative two-building municipal project which was completed in 2023. The initial design optimization and operational strategy were conceived by muGrid Analytics to meet the county’s goal of resilient backup power, rate tariff savings, and reduced $CO_2$ emissions. In addition to municipal offices, the project provides multi-day backup power for a 911 emergency call center and data server. The schematic in Figure 1.4 shows the the DER power connections with the load and grid, as well as control and communication links.

![Schematic of the Bayfield County Jail-Courthouse microgrid](img/blog/thesis/ch1/jail-courthouse-microgrid.png)
**Figure 1.4.** Schematic of the Bayfield County Jail-Courthouse microgrid

The microgrid incorporates an existing 200 kW diesel generator and an existing solar PV array, while adding more solar capacity, the li-ion battery, the microgrid controller, and islanding switch. The islanding switch is a medium voltage (MV) recloser, allowing the two separate buildings to be islanded during a grid outage using a small portion of the public distribution grid under the Xcel Energy Resilience Service Pilot program. Other design challenges include operating the battery and generator in cold weather where the daily average low temperature in January is -12 °C, parallel operation of the diesel generator and power converter DERs, and robust coordination logic between the islanding switch and DERs during islanding and unislanding procedures.

**Table 1.2.** Bayfield County Jail-Courthouse electric tariff

| **TOU Period** | **Hours** | **Prices Summer** | **Prices Winter** |
| --- | --- | --- | --- |
|  |  | **(Jun 1 - Sep 30 )** | **(Oct 1 - May 30)** |
| Peak | 9:00-20:59¹ | 0.075 \$/kWh | 0.070 \$/kWh |
|  |  | 13 \$/kW³ | 10 \$/kW³ |
| Off Peak | 0:00-8:59, 21:00-23:59, | 0.056 \$/kWh | 0.056 \$/kWh |
|  | 0:00-23:59² |  |  |

¹Weekdays, ²weekends, ³max 15-minute interval microgrid load power each month

The microgrid is primarily grid-connected, during which time the objective is to reduce the retail cost of energy, which is described in Table 1.2, with the main decision variable being charge and discharge of the battery. Given the price of maximum monthly load power during the peak period, called a demand charge, and the relatively small difference in energy prices from peak to off peak periods, the optimal strategy is mostly peak shaving from 9:00 to 21:00 local time on weekdays only. An example two days of operation are shown in Figure 1.5. Peak shaving thresholds are calculated using muGrid’s optimal and proprietary method, and the battery is dispatched the hold the microgrid load below the threshold, including any solar production. The battery opportunistically charges to have adequate state of charge (SOC) for the next load peak.

![Example of battery peak shaving operation](img/blog/thesis/ch1/jail-courthouse-peak-shave.png)
**Figure 1.5.** Example of battery peak shaving operation

In the case of a grid outage, the islanding switch opens and the DERs serve the load. When solar production is available and the load is below 90 kW, the battery operates in grid forming mode to control voltage and frequency, while the solar inverters grid follow and simply produce as much energy as is available. Any solar production in excess of the load is curtailed. If the load rises above 90 kW the diesel generator is turned on in grid forming mode with its isolation switch open, and is then switched into the microgrid while the battery quickly switches to grid following mode and matches the phases of the generator’s voltage signal.

### Objective Function

The objective function, or cost function, together with constraints is possibly the most important component in solving the energy management problem. It essentially answers the question: what is the goal and what latitude do we have to accomplish it?

The general goal of every electric power system is to provide cost-effective and reliable cost-effective electricity [^t1-25]. Given a market perspective, attention must be paid to what good or service is being provided, at what time and location, and what the value of that good or service is. This is especially true if energy is not necessarily exchanged, for example capacity markets, making the accounting less clear. Therefore, the microgrid objective function begins with the stakeholder perspective, the consumer, but can be expanded to include multiple electric consumers, entire distribution networks, or even an entire regional or national region of the power system. Reliability is often formulated as a constraint: the load must be served in every instance.

Costs can be purely energetic, monetary, carbon ($CO_{2}$-equivalent), biodiversity-related, societal, and can have more than one aspect as in (1.1). Energetic or monetary costs are often tangibly paid directly by the consumer, whereas the more ecological and societal costs are often distributed among many consumers and harder to identify. One way to resolve this is to try and price the consumer’s contribution to the larger problems. Carbon cap-and-trade regulation and markets force mainly industrial polluters to buy carbon credits to offset some of their emissions. In various carbon markets the price of a tonne (metric) of carbon can range substantially and depends very much on the local regulations and market conditions, but 10-100 USD/tonne is a rough range. Consumers directly participating in cap-and-trade will directly pay this cost for their emissions. Other consumers with a policy of reducing emissions can estimate the carbon intensity of grid power and local generation, and build their objective function to include the cost of using either relative to cleaner sources.

In some cases a purely energetic perspective can be appropriate, however, the perspective of this work is techno-economic and includes also operating and capital costs. Most holistic solutions also consider a relevant environmental or social aspect as in (1.1).

$$
Cost_{total} = Cost_{monetary} + Cost_{social-environmental} \tag{1.1}
$$

The objective function needs a direction of optimality, maximization or minimization, and will likely have some constraints. Equation (1.2) is a general form of the objective function, where the decision variables are contained in the vector $x$.

$$
\begin{align}
\min [ Cost_{[\$]} &= Cost_{[\$],monetary}(x)+Cost_{[\$],social-environmental}(x) ] \tag{1.2} \\
& \text{Subject to:} \notag \\
& x \le Constraints \notag
\end{align}
$$

The objective function is often a simplification of the problem, potentially missing certain important aspects that are difficult to quantify. This is especially true of complex or subjective benefits such as the cultural value of green areas to local communities instead of a solar PV array. The cost function should therefore be considered as a guide but not a rule, especially during the microgrid design phase.

#### Cost of Energy

Successful approaches to managing a microgrid should include the operational or marginal cost of energy to the user, wit or without components of a larger, smart grid present. In the 20th century electric power systems around the world experienced an increase in reliability and a decrease in cost, attributable to the competition and the liberalization of energy production and transmission [^t1-25]. Ignoring cost and forcing dependence on locally produced energy would be a step backward and will ultimately hinder the clean energy transition. Rather, an approach of optimized exchange between smart grids and microgrids is beneficial to consumers, producers, and even policy makers.

**Retail electric tariff.**

A practical but common economic cost function is reducing a consumers retail electric cost. This is simply because it is the one that is available in the absence of any other programs or contracts with the electricity provider, grid operator, or other consumers. To protect consumers from volatile energy prices, traditional retail electric tariffs were relatively flat per-kWh prices which only varied seasonally or slowly over time. Dynamic or TOU pricing schemes are relatively new, although in the US interest in them arose during the 1970’s energy crisis [^t1-26]. In these tariffs, a few or several different energy prices vary depending on the hour of the day and day of the week, usually with not more than two to five different periods per day. Table 1.3 shows an example of TOU prices.

**Table 1.3.** Example of retail TOU energy and power prices

| **Property** | **Off Peak** | **Peak** |
| --- | --- | --- |
| Period | 0:00-15:59$^{1}$, 21:00-23:59 | 16:00-20:59 |
| Energy Price | 0.20 \$/kWh | 0.30 \$/kWh |
| Power Price | 0 \$/kW/month | 10 \$/kW/month |

$^{1}$Period ends at exactly the beginning of the next hour

Since a typical billing period is one month, we can define the retail energy cost for two TOU periods with the equations (1.3a), (1.3b) and (1.3c). This of course can be generalized for any number of TOU periods, including overlapping periods. It is assumed that the microgrid is entirely behind one electric meter.

$$
\begin{align}
Microgrid_{[kWh]}^{(Off Peak)} &= \Delta t \sum_{t=0}^{T} Microgrid_{[kW]}^{(t)} \tag{1.3a} \\
& \forall t \in [0:00-15:59,\ 21:00-23:59] \notag \\
Microgrid_{[kWh]}^{(Peak)} &= \Delta t \sum_{t=0}^{T} Microgrid_{[kW]}^{(t)} \forall t \in [16:00-20:59] \tag{1.3b} \\
Cost_{[\$]} &= Price_{[\$/kWh]}^{(OffPeak)} \times Microgrid_{[kWh]}^{(OffPeak)} \tag{1.3c} \\
&+ Price_{[\$/kWh]}^{(Peak)} \times Microgrid_{[kWh]}^{(Peak)} \notag
\end{align}
$$

In some regulatory areas such as the US and Germany [^t1-27], tariffs can also include a price on peak power, also called a demand charge. There are many implementations of this but the following example in ((1.4)) can be generalized. Peak power is calculated as the maximum of the load power time series in a given billing period (e.g. 1 month) inside a certain TOU period (e.g. 9:00-21:00). Lastly, the load power time series is usually the average power over a given interval (e.g. 15 minutes).

$$
\begin{align}
\text{Cost}_{[\$]} &= \text{EnergyPrice}_{[\$/\text{kWh}]}^{(\text{OffPeak})} \times \text{Microgrid}_{[\text{kWh}]}^{(\text{OffPeak})} \tag{1.4} \\
&+ \text{EnergyPrice}_{[\$/\text{kWh}]}^{(\text{Peak})} \times \text{Microgrid}_{[\text{kWh}]}^{(\text{Peak})} \notag \\
&+ \text{PowerPrice}_{[\$/\text{kW}]}^{(\text{Peak})} \times \max\bigl(\text{Microgrid}_{[\text{kW}]}^{(\text{Peak})}\bigr) \notag
\end{align}
$$

Similar to high retail energy prices, a substantial power price incentivizes flattening the load, or increasing the load factor, during that period. However since the peak power component is a maximum, it better mimics how utilities need to invest in infrastructure to always have capacity for the maximum power.

**Excess renewable energy production.**

So far the economic components of the cost function have only included those related to consumption. However most prosumers will occasionally export to the grid. This may be involuntarily because load is less than generation and the site has no available storage, or voluntary because of an economic advantage. The latter of course depends on a contractual revenue source, an example of this occurrence is presented in Table 1.4.

**Table 1.4.** Example of retail TOU energy and power prices with selling

| **Property** | **Off Peak** | **Peak** |
| --- | --- | --- |
| Period | 0:00-15:59$^{1}$, 21:00-23:59 | 16:00-20:59 |
| Energy Price \[\$/kWh\] | 0.20 | 0.30 |
| Energy Sell Price \[\$/kWh\] | 0.10 | 0.10 |
| Power Price \[\$/kW/month\] | 0 | 10 |

$^{1}$Period ends at exactly the beginning of the next hour

Unlike consumer tariffs which dont vary as much as market prices to protect the consumer, the valuation of export to the grid can even be equal to a local nodal or zonal price in every hour, or a calculation based on those prices such as is the case with the Italian “exchange on the spot” (*scambio sul posto*).

**Non-tariff based incentives.**

While optimizing within the existing consumer tariff structure is practical and usually accepted without a further contract with the grid operator, the incentive is often missing for the microgrid to support the grid when needed, and therefore an opportunity is missed.

**Demand response.**

Demand response was historically one of the first opportunities for consumers to provide a service to the grid, after the simple tariff-based, passive demand management programs. This required more integration since industry loads were usually controllable, but now the need for negative flexibility would be dispatched by a grid operator. This was originally and often is still a phone call to large single loads. However with protocols like OpenADR, substation automation, and 3rd party aggregators, DR can be treated like a dispatchable generation asset. This was an important step for smart grids and distributed resources, so much in fact that the legality of DR was finally upheld in the US Supreme Court case “FERC v. Electric Power Supply Association" of 2016, a case summary is available in [^t1-28].

During a specific time of need determined by the grid operator, demand response activation interrupts or decreases specific loads such as electric arc furnaces or lighting, or can even disconnect entire buildings or microgrids. Often with DR, the magnitude of downward flexibility is somewhat stochastic since it depends on how the load would have naturally operated in the DR period. Participants in DR are usually compensated per kWh but can also be penalized heavily for not dispatching as contracted.

**Flexibility.**

As building automation and distributed energy resources propagate into the building stock there are more options for prosumers to somewhat increase or decrease their load without completely disconnecting from the grid. This is known as flexibility, positive in the case of increasing load and negative in the case of decreasing. Negative flexibility may even reach negative values, exporting to the grid. The exact payment structure and signal or schedule depends on the specific program and may interface directly with grid operators or via third-party aggregators. In any case, the microgrid or prosumer receives a financial benefit that typically reflects prices in ancillary services markets rather than spot market prices, such as in [^t1-29], [^t1-30], and [^t1-31].

**Frequency regulation.**

The grid frequency is maintained close to the nominal value by many tools, one of which is typically called primary or automatic frequency control. In the EU generators over 10 MW are obligated to participate by installing a frequency controller that makes small adjustments to a generator’s real power output based on the frequency deviation: $\Delta f = f_{actual} - f_{nominal}$ [^t1-32]. However, in some regulatory areas, smaller generators and prosumers can also participate, more often those connected to the transmission networks rather than distribution. The remuneration is fundamentally different from the aforementioned components of the cost function because automatic frequency regulation is a continuous service and each energy asset exchanges relatively little energy compared to programs such as demand response. This is why large generators can both participate in markets as well as frequency regulation.

**Value of lost load.**

Thus far the cost function components are all explicit: actual energy exchange or financial transactions. The value of lost load - the negative economic impact of a blackout to a single consumer - is instead usually a combination of explicit and implicit cost and is difficult to estimate. Industrial or commercial consumers where a product or service is a direct result of using electricity may be able to calculate the actual monetary damage due to outages occurring at different times and lasting different durations. However many consumers instead suffer a general interruption of life and business, where some activities are genuinely degraded and others are simply delayed until the outage ends [^t1-33]. The important consideration is to estimate, even qualitatively if necessary, the importance to the consumer of serving the load. In this way a microgrid controller can make the best decision for the consumer in emergency situations or when possibly even when its economically advantageous to tolerate loss of load, for instance by full load reduction without adequate local DERs. Also this information is crucial during the optimal sizing of assets during the design phase of resilient microgrids.

**Cycle cost of battery.**

While downward flexibility of any kind produces revenue in the form of less energy purchased from the grid, the downward flexibility may come at a specific cost. Load control or curtailment may have a cost similar to value of lost load, or no clear cost at all. Charging a battery however has an explicit cost of the energy required to charge the battery including the round trip inefficiency, which is modeled explicitly with the rate tariff and the mathematical estimator of SOC. There is an additional implicit cost of degradation due to using, or cycling, the battery.

Battery degradation refers to both energy capacity fade and increased internal resistance (decreasing power capacity) [^t1-34]. The most*in vivo* explanatory variables for modeling degradation are depth of discharge, annual throughput, calendar time, and temperature [^t1-34]. In addition the specific parameters, or dependence on each of those variables, changes with cell chemistry.

important variables include time in service ("calendar life"), total sum as well as maximum current throughput ("cycling life"), extreme as well as average cell temperature, and depth of discharge, and in

#### Social and environmental

The clean energy transformation is being driven by a lack of valorization of natural resources, and therefore solutions to the transition should not make the same mistakes of the past.

And there are many complex and difficult to quantify benefits of green spaces in communities, biodiversity elements such as habitat for pollinators, and the ability of permeable surfaces - where rain water can easily enter the ground - to reduce urban flooding. A holistic and community-oriented microgrid project should consider many of these non-energetic and non-monetary costs.

**Greenhouse Gas Emissions.**

Many communities and policy makers value the power of renewable energy and smarter, more efficient grids to reduce $CO_2$-equivalent emissions. This, combined with a life-cycle analysis of any impact on the local environment, can give decision makers the information to truly minimize emissions. In some cases, trees sequester carbon from the atmosphere at a lower unit cost than the reduction attributed to solar PV [^t1-35]. In some cases the economic value of a unit of emissions reduction is relatively easy to calculate and could be including in a cost function in monetary terms, especially where the alternative is buying carbon credits on an open market. However in other cases, a unit of $CO_2$-equivalent reduction may have a high and non-monetary value due to ethical considerations or the legal consequences of a state or country not meeting its pledged emissions reduction target. Often the latter is the case, and emissions reduction may need to be an independent variable in a multi-objective minimization problem.

**Local environment.**

Lastly is a conglomerate category of local environmental benefits such as clean air and water, green areas for urban temperature management and public enjoyment, pollinator habitat, erosion control, and general biodiversity. Unfortunately the current state of research can be scarce, for instance the impact of solar PV arrays on biodiversity [^t1-36]. Usually social and environmental costs are formulated in regulatory constraint on new construction projects, especially near wetland or sites of historical significance. But strong environmental regulation may not exist in some contexts. The most powerful tool in this case is a life cycle assessment of each relevant aspect of the local environment, and a multi-objective design optimization exercise. Alternatively hard constraints to the objective function can be used, for example requiring that energy purchased from the grid be below a certain carbon intensity (t$CO_{2}$-eq/kWh) Attention should be paid to the impacts of different technologies which will vary widely, for example solar PV tends to consume soil compared to micro-hydroelectric which impacts downstream aquatic habitats with reduced flow for the length of the penstock.

### Optimizer

An effective EMS now needs to minimize the objective function, not just once, but continuously while in operation. This typically means a discrete time interval in between optimizations of the cost function, and can be anywhere from 5 to 60 minutes. For clarity in writing and because the MG2Lab EMS functions so, we’ll simplify and say the optimizer runs once every 15 minutes. Therefore, the optimizer is able to read new information from the world and react with a new decision only once per hour. During the hour it is possible that the "schedule" remains fixed, nothing changes as the decision to charge or discharge at a certain power cannot be updated until the next optimization run. Alternatively some other decision maker comes into play, often a heuristic algorithm. This "second layer" algorithm has its own goals, connected to but not totally encapsulating the total objective function.

Does the optimizer necessarily need forecasting? Not necessarily. Some cost functions are quite simple or because the information is known perfect in advance, such as prices in a day-ahead spot market. However, often with TOU or market pricing and variable load, forecasting will indeed help the optimizer.

#### Rolling Horizon Approach

Rolling horizon is a common formulation of the optimizer, and the one used in the MG2Lab EMS as in [^t1-9]. The EMS at time $t$ "looks" into the future $T$ time steps to the horizon time $t+T$, predicting what the future until then will be and making a plan (optimizing) to dispatch available resources to minimize the cost function. At time $t$ the EMS needs to predict or know in advance all the components of the cost function, typically: (1) net load (true consumption less renewable generation), and both (2) buying and selling prices to the grid. Often (2) is known in advance because the retail tariff is a TOU scheme (where prices change predictably based on the hour of the day) or the prices are from the day-ahead market and are known in advance. That leaves prediction the (1) net load, which is composed of (1a) an electric load forecast and (1b) renewable production forecast, for the time period $t$ to $t+T$. With the predicted load and generation, the EMS chooses a dispatch profile, for instance charging and discharging a battery, to minimize the cost. Then, the EMS acts on the first value of that profile, corresponding with time $t$, and waits one hour for the process to repeat again at $t+1$ for horizon $t+T+1$ with new information about what happened during hour $t$.

This is mostly a qualitative explanation of a rolling horizon optimizer, which will be developed in further detail, especially in Chapter 2. The important observations are that (a) the distributed energy management problem aims to minimize an objective function, (b) the method for doing so often relies on a rolling horizon approach where the optimizer makes a dispatch plan using forecasted load and generation, (c) that plan results in a decision in the current moment, which persists some short during of time until the EMS needs to repeat the process.

## References

[^t1-1]: T. Simpkins, et al., "REopt: A Platform for Energy System Integration and Optimization", vol. Volume 2: Economic, Environmental, and Policy Aspects of Alternate Energy; Fuels and Infrastructure, Biofuels and Energy Storage; High Performance Buildings; Solar Buildings, Including Solar Climate Control/Heating/Cooling; Sustainable Cities and Communities, Including Transportation; Thermofluid Analysis of Energy Systems, Including Exergy and Thermoeconomics, 2014. [doi](https://doi.org/10.1115/ES2014-6570)
[^t1-2]: M. Wood, S. Matrone, S. Leva, E. Ogliari, "Strategies for hybrid renewable energy sources integration in smart grid and microgrid", *Hybrid energy systems: Planning, operation and optimization*.
[^t1-3]: M. Wood, E. Ogliari, S. Leva, "Peak shaving with bifacial solar PV: Simulated storage battery dispatch for electric vehicle charging", *2024 IEEE international conference on environment and electrical engineering and 2024 IEEE industrial and commercial power systems europe (EEEIC i&CPS europe)*, pp. 1-6, 2024. [doi](https://doi.org/10.1109/EEEIC/ICPSEurope61470.2024.10751488)
[^t1-4]: M. Wood, E. Ogliari, S. Leva, "The value of forecasting: The effect of building load forecast errors on the performance of an optimal energy management system", *2024 IEEE 8th forum on research and technologies for society and industry innovation (RTSI)*, pp. 42-47, 2024.
[^t1-5]: S. S. Zehra, M. J. Wood, F. Grimaccia, M. Mussetta, "A cost-effective fuzzy-based demand-response energy management for batteries and photovoltaics", *2023 11th international conference on smart grid (icSmartGrid)*, pp. 1-6, 2023.
[^t1-6]: D. Mazzeo, N. Matera, M. J. Wood, E. Ogliari, S. Leva, "Bifacial photovoltaics for agricultural vehicles: A comparative energy analysis", *2024 IEEE 22nd mediterranean electrotechnical conference (MELECON)*, pp. 990-995, 2024.
[^t1-7]: M. Wood, E. Ogliari, A. Nespoli, T. Simpkins, S. Leva, "Day ahead electric load forecast: A comprehensive LSTM-EMD methodology and several diverse case studies", *Forecasting*, vol. 5, pp. 297-314, 2023.
[^t1-8]: M. Wood, S. Matrone, E. Ogliari, S. Leva, "Comparing peak electricity load forecasting models for an industrial and a residential building", *Mathematics and Computers in Simulation*, 2025.
[^t1-9]: G. Manzolini, et al., "Impact of PV and EV forecasting in the operation of a microgrid", *Forecasting*, vol. 6, pp. 591-615, 2024. [doi](https://doi.org/10.3390/forecast6030032)
[^t1-10]: S. Wu, et al., "Automated literature research and review-generation method based on large language models", *National Science Review*, vol. 12, pp. nwaf169, 2025. [doi](https://doi.org/10.1093/nsr/nwaf169)
[^t1-11]: World Economic Forum, "IEA: More than a third of the world’s electricity will come from renewables in 2025", https://www.weforum.org/stories/2023/03/electricity-generation-renewables-power-iea/, 2023.
[^t1-12]: IEA, "Electricity market report 2023", IEA, Paris, 2023. [link](https://www.iea.org/reports/electricity-market-report-2023)
[^t1-13]: IEA, "Global overview – Renewables 2024 – Analysis", *IEA*. [link](https://www.iea.org/reports/renewables-2024/global-overview)
[^t1-14]: D. Yang, et al., "A review of solar forecasting, its dependence on atmospheric sciences and implications for grid integration: Towards carbon neutrality", *Renewable and Sustainable Energy Reviews*, vol. 161, pp. 112348, 2022. [doi](https://doi.org/10.1016/j.rser.2022.112348)
[^t1-15]: A. H. A. Al-Waeli, H. A. Kazem, M. T. Chaichan, K. Sopian, "The Impact of Climatic Conditions on PV/PVT Outcomes", *Photovoltaic/Thermal (PV/T) Systems: Principles, Design, and Applications*, pp. 173-222, 2019. [doi](https://doi.org/10.1007/978-3-030-27824-3_5)
[^t1-16]: A. Zahedi, "Maximizing solar PV energy penetration using energy storage technology", *Renewable and Sustainable Energy Reviews*, vol. 15, pp. 866-870, 2011. [doi](https://doi.org/10.1016/j.rser.2010.09.011)
[^t1-17]: Z. Liu, Y. Du, "Evolution towards dispatchable PV using forecasting, storage, and curtailment: A review", *Electric Power Systems Research*, vol. 223, pp. 109554, 2023. [doi](https://doi.org/10.1016/j.epsr.2023.109554)
[^t1-18]: G. Kakoulaki, et al., "Benefits of pairing floating solar photovoltaics with hydropower reservoirs in Europe", *Renewable and Sustainable Energy Reviews*, vol. 171, pp. 112989, 2023. [doi](https://doi.org/10.1016/j.rser.2022.112989)
[^t1-19]: L. Olatomiwa, S. Mekhilef, M. S. Ismail, M. Moghavvemi, "Energy management strategies in hybrid renewable energy systems: A review", *Renewable and Sustainable Energy Reviews*, vol. 62, pp. 821-835, 2016. [doi](https://doi.org/10.1016/j.rser.2016.05.040)
[^t1-20]: J. J. Moreno Escobar, O. Morales Matamoros, R. Tejeida Padilla, I. Lina Reyes, H. Quintana Espinosa, "A Comprehensive Review on Smart Grids: Challenges and Opportunities", *Sensors*, vol. 21, pp. 6978, 2021. [doi](https://doi.org/10.3390/s21216978)
[^t1-21]: R. H. Lasseter, P. Paigi, "Microgrid: A conceptual solution", *2004 IEEE 35th annual power electronics specialists conference (IEEE cat. No. 04CH37551)*, vol. 6, pp. 4285-4290, 2004.
[^t1-22]: S. Matrone, E. Ogliari, A. Nespoli, S. Leva, "Electric vehicle supply equipment day-ahead power forecast based on deep learning and the attention mechanism", *IEEE Transactions on Intelligent Transportation Systems*, vol. 25, pp. 9563-9571, 2024. [doi](https://doi.org/10.1109/TITS.2024.3391375)
[^t1-23]: A. Nespoli, et al., "Day-Ahead Photovoltaic Forecasting: A Comparison of the Most Effective Techniques", *Energies*, vol. 12, pp. 1621, 2019. [doi](https://doi.org/10.3390/en12091621)
[^t1-24]: M. Delfanti, et al., "Grid-tie and off-grid operations for an innovative microgrid realized in leonardo campus of politecnico di milano", *2019 IEEE 5th international forum on research and technology for society and industry (RTSI)*, pp. 103-108, 2019. [doi](https://doi.org/10.1109/RTSI.2019.8895582)
[^t1-25]: D. S. Kirschen, G. Strbac, "Fundamentals of power system economics", John Wiley & Sons, 2018.
[^t1-26]: L. Zhao, Z. Yang, W. J. Lee, "The impact of time-of-use (TOU) rate structure on consumption patterns of the residential customers", *IEEE Transactions on Industry Applications*, vol. 53, pp. 5130-5138, 2017.
[^t1-27]: M. Schreiber, M. E. Wainstein, P. Hochloff, R. Dargaville, "Flexible electricity tariffs: Power and energy price signals designed for a smarter grid", *Energy*, vol. 93, pp. 2568-2581, 2015.
[^t1-28]: K. J. Williams, "Federal energy regulatory commission v. Electric power supply association", *Public Land & Resources Law Review*, pp. 30, 2016.
[^t1-29]: G. M. Tina, S. Aneli, A. Gagliano, "Technical and economic analysis of the provision of ancillary services through the flexibility of HVAC system in shopping centers", *Energy*, vol. 258, pp. 124860, 2022.
[^t1-30]: B. Biegel, M. Westenholz, L. H. Hansen, J. Stoustrup, P. Andersen, S. Harbo, "Integration of flexible consumers in the ancillary service markets", *Energy*, vol. 67, pp. 479-489, 2014.
[^t1-31]: H. Sæle, A. Morch, M. Z. Degefa, I. Oleinikova, "Assessment of flexibility in different ancillary services for the power system", *2020 17th international conference on the european energy market (EEM)*, pp. 1-6, 2020.
[^t1-32]: L. Li, D. Zhu, X. Zou, J. Hu, Y. Kang, J. M. Guerrero, "Review of frequency regulation requirements for wind power plants in international grid codes", *Renewable and Sustainable Energy Reviews*, vol. 187, pp. 113731, 2023.
[^t1-33]: R. K. Chauhan, K. Chauhan, S. N. Singh, "Microgrids for rural areas: Research and case studies", IET, vol. 160, 2020.
[^t1-34]: P. P. Mishra, et al., "Analysis of degradation in residential battery energy storage systems for rate-based use-cases", *Applied Energy*, vol. 264, pp. 114632, 2020. [doi](https://doi.org/https://doi.org/10.1016/j.apenergy.2020.114632)
[^t1-35]: W. Y. Liu, Y. H. Chiang, C. C. Lin, "Adopting renewable energies to meet the carbon reduction target: Is forest carbon sequestration cheaper?", *Energy*, vol. 246, pp. 123328, 2022.
[^t1-36]: J. Gómez-Catasús, et al., "Solar photovoltaic energy development and biodiversity conservation: Current knowledge and research gaps", *Conservation Letters*, pp. e13025, 2024.

# Energy Management: The Decision Maker

*PhD Thesis · Michael Wood · Politecnico di Milano · **Oct 2025***

> All computers are just carefully organized sand. Everything is hard until someone makes it easy.
>
> — *Randall Munroe, xkcd 1349*

This chapter looks closely at the operation of two different EMSs in very different simulated scenarios, each to discover different dynamics related to load forecasting.

In the [Load Peak Shaving With Bifacial Solar PV](#thesis-2-decision-maker/load-peak-shaving-with-bifacial-solar-pv) section a threshold-based peak shaving algorithm is developed which dispatches battery storage to minimize the retail cost of energy at an EV charging station with co-located bifacial solar. Several scenarios are considered with different solar array configurations and battery capacities. While the non-predictive method is mostly effective at using late afternoon solar production to shave evening peaks, Figure 2.5 shows the main limitation, that the method cannot "predict" the evening consumption peak and therefore does not adequately save energy in the battery for that crucial moment.

Later in the [Value of Forecasting](#thesis-2-decision-maker/value-of-forecasting) section an optimal EMS managing a storage battery to reduce the cost of energy for a given load. The EMS utilizes various designed-by-hand load forecasts, each resulting in a different cost of energy for the same period of true load. The forecasts are manipulated to have a different *distribution* of errors, despite the mean absolute error (MAE) in (2.1) of errors being the same for each (except the perfect forecast which has the MAE equal to zero by definition and the persistence forecast, which can’t be manipulated to have a particular MAE). These different error distributions create a wide range in EMS performance, as measured on a skill-type scale where 0% is a do-nothing case (with no forecasting or battery operation) and 100% is the perfect forecast fed to the optimal EMS. This is a key finding of the research, that simply creating a forecast in ignorance of the EMS dynamics can result in a completely unexpected performance.

$$
\begin{align}
\text{MAE} = \frac{1}{N} \sum_{t=1}^N |Y_{forecast}(t) - Y_{true}(t)| \tag{2.1} \\
\text{NMAE} = \frac{MAE}{max(Y_{true})} \tag{2.2}
\end{align}
$$

## Load Peak Shaving With Bifacial Solar PV

The renewable energy transition will oversee a global shift toward electric energy consumption and renewable electric energy production in the coming decades. Since most electric transmission and distribution networks were built slowly over many decades, electric load growth will almost definitely outpace network upgrades. This is especially true for EV charging which coincides with existing peaks [^t2-1], further decreasing the load factor ($P_{load,avg} P_{load,max}^{-1}$).

Consumers and fleets will be able to schedule charging for off-peak times and at lower power than the maximum and will do so if compensated or if charging is regulated. However public fast charging stations, among other cases, will often have a need to charge at high power and when the network is already near its peak. PV arrays, since they are not dispatchable, may stochastically reduce these peaks based on weather conditions, but also contribute to large transients in the net load, especially during peak load periods. This can be mitigated with nowcasting techniques that identify clouds with a 15-minute time horizon such as in [^t2-2]. In many cases, dispatchable energy assets such as electric storage will still be required.

Peak load management, referred to here as peak shaving, reduces load during periods of high load or high prices at a certain place in the network. Load curtailment, load re-scheduling, electric energy storage (battery or otherwise), or dispatchable DERs are often employed [^t2-3]. Peaks may be defined statistically or maybe at a somewhat constant threshold. Grid operators may use peak shaving to increase power quality, defer future infrastructure upgrades, decrease losses, or reduce energy costs. Consumers may reduce their peaks for direct retail cost savings, but increasingly utilities and governments are compensating users to reduce peaks to defer infrastructure upgrades. Some carbon emission reduction is possible by reducing the on-off transitions of peaking plants due to load peaks [^t2-3]. A related problem is peak price management, which applies when market prices fluctuate naturally and is outside the scope of this study.

In the literature, peak shaving papers often don’t consider the retail cost of electricity and rarely utilize vertical bifacial solar PV or a threshold-based approach. In [^t2-4] authors forecast load and choose a SOC trajectory to manage load peaks. Linear programming optimization in [^t2-5] reduces the on-peak load of residential EV charging by dispatching a battery. In [^t2-6] a multi-agent system buys and sells energy in a local energy market for a residence with solar PV and a dispatchable vehicle-to-home EV battery. Solar power is estimated using global datasets in [^t2-7] and [^t2-8] which aids in calculating the net load peak. In [^t2-9] authors optimized peak shaving based on a rate tariff and a technical power threshold. Vertical bifacial has been benchmarked in the literature and evaluated for new applications such as public highway solar installations [^t2-10]. Vertical bifacial solar is coupled with a storage battery in [^t2-11] and in [^t2-12] with a rule-based peak shaving algorithm, reducing EV charging load peaks by 38.6% and 79%, respectively. However, the retail energy cost isn’t estimated and a comparison is not made to understand the relative merit of vertical bifacial compared to south-facing modules. Among some other PV modules [^t2-13] Bifacial PV has been studied extensively in the literature, performing around 11% better than comparable monofacial PV [^t2-14].

The main novelty of the study presented in this chapter is analyzing the benefit of vertical bifacial solar in a peak shaving energy dispatch application, with a positive finding in certain cases. The cases consider different battery capacities, solar PV capacities, and solar PV arrays with different combinations of typical south-facing solar modules and vertical bifacial modules. The product is a reproducible methodology implemented in Python.

### Methodology

![Charging Site One Line Schematic](img/blog/thesis/ch2/oneline.png)
**Figure 2.1.** Charging Site One Line Schematic. Simplified one-line schematic of the EV charging station with true measured EV charging power, modeled on-site solar generation, and a modeled stationary battery for economic peak shaving.

The methodology of this study is a set of energy dispatch computer simulations, mathematically formulated in (2.3). We define the main power flow time series, all functions of discrete time, in units of $kW$, and $\in \mathbb{R}_0^+$:

- Load consumption: $L(t)$

- Solar production: $S(t)$

- Battery discharge: $B_d(t)$

- Battery charge: $B_c(t)$

- Net load: $L_n = L - S$

- Site load: $L_s = L - S - B_d + B_c$

- Peak shaving threshold: $T(t)$

A subscript $k$ for any variable denotes the TOU period to which it belongs, of $K$ total TOU periods.

#### Peak Shaving Algorithm

Each simulation is performed on a month of time series data, stepping sequentially forward through the time steps. If the net load is above the threshold $T$ the battery discharges at $L_n - T$. If the net load is below the threshold $T$ the battery charges at $T - L_n$. Essentially, the battery tries to maintain the site load as close as possible to the threshold, within its technical limits of power and energy capacity. At the beginning of a new month simulation, a gradient descent optimizer chooses the thresholds for each TOU period. The threshold is independent for each TOU period: if an electric tariff has three TOU periods (e.g. peak, mid-peak, and off-peak) there will be different separate thresholds.

$$
\begin{align}
\exists B_d, B_c\ & s.t.\ T\ = L-S-B_d+B_c, \forall\ t \tag{2.3} \\
& \text{subject to: } \notag \\
B_d, B_c &= 0,\forall\ t \tag{2.4} \\
B_c, B_d & \le B_{p,max},\forall\ t \tag{2.5} \\
B_e(t) & = B_{e,init} + \Delta t \Sigma_0^t{ [ B_c(t) \eta - B_d(t) \eta^{-1} ]} \tag{2.6}
\end{align}
$$

$$
\begin{align}
& \text{where:} \notag \\
t & \in \{0, 0.25, 0.5, 0.75 ... t_{f}\} (h) \text{: time step} \notag \\
\Delta t & = 0.25 (h) \notag \\
B_{p,max} & \in \mathbb{R}_0^+ (kWh) \text{: battery maximum power } \notag \\
B_e(t) & \in \mathbb{R}_0^+ (kWh) \text{: state of charge } \notag \\
B_{e,init} & \in \mathbb{R}_0^+ (kWh) \text{: initial state of charge } \notag \\
B_{e,max} & \in \mathbb{R}_0^+ (kWh) \text{: battery energy capacity} \notag \\
\eta & \in \mathbb{R}\ |\ 0<\eta<1 \text{: charge and discharge} \notag \\
& \text{ efficiency} \notag
\end{align}
$$

#### Battery

The battery is simulated with a minimum and maximum power and energy capacity, where the power capacity is 1 C in all cases. While 1 C is aggressive it is typical for "power" applications like frequency regulation and peak shaving, otherwise 0.25 to - 0.5 C is more common. State of charge $B_e$ is estimated by coulomb counting and a fixed half-cycle charging and discharging efficiency of 90%, making the full-cycle efficiency 81%.

#### Electric Tariff

The electric tariff determines the total cost of electric service $C$, which is the sum of the monthly retail cost $C_m$. In this context, the main benefit of peak shaving is a reduction in the total cost to the consumer. See (2.18). The energy cost is the energy delivered to the site multiplied by the energy price for that TOU period. The power cost is the monthly maximum of the 15-minute non-moving average site load for a certain TOU period, multiplied by the power price for that TOU period. Essentially, the energy cost is proportional to the area under the site load curve and the the power cost is proportional to the maximum monthly site load.

$$
\begin{align}
C_m & = \sum_k^K [p_{p,k,m} max(L^+_{site,k,m})] \tag{2.7} \\
& + \sum_k^K [p_{e,k,m} \sum (L^+_{site,k,m}\Delta t) ] \notag \\
& \text{subject to:} \notag \\
L_{site,k,m}^+(t) & = L_s(t)\ \forall L_s(t)>0 \tag{2.8}
\end{align}
$$

$$
\begin{align}
& \text{where:} \notag \\
k & \text{: TOU period} \notag \\
K & \text{: total TOU periods} \notag \\
m & \text{: month} \notag \\
C_m & \in \mathbb{R}^+ (\$) \text{: monthly retail electric cost} \notag \\
p_{p,k,m} & \in \mathbb{R}^+ (\$/kW) \text{: power price for TOU} \notag \\
p_{e,k,m} & \in \mathbb{R}^+ (\$/kWh) \text{: energy price for TOU} \notag
\end{align}
$$

#### Threshold Optimizer

The peak shaving thresholds (one per TOU period) are determined monthly by a custom gradient descent optimizer. The objective function $C_m$ minimizes the retail energy cost of one month, as in (2.9). Beginning from an initial guess the Newton-Raphson-based optimizer calculates the batch gradient and updates parameters based on a learning rate of 0.01 [^t2-15]. This continues until the stopping condition is met, minimum cost for a patience of 50 iterations. This method is preferred over linear programming because it will minimize a variety of cost functions without needing to reformulate the linear program for each specific case study.

$$
\begin{align}
min[C_m(B_c,B_d)] & = min[C_m(T_1,T_2,..T_K)] \tag{2.9} \\
& \text{subject to: } \notag \\
B_c(t) & \le B_{p,max} \tag{2.10} \\
B_d(t) & \le B_{p,max} \tag{2.11} \\
0 & \le B_{e}(t) \le B_{e,max} \tag{2.12}
\end{align}
$$

#### Time Series Data

All time series data is average real power over a 15-minute interval or is mean-downsampled to that interval. Timestamps are ISO-8601 format and beginning-of-period convention, so the 15-minute interval 1 January 2019 13:00:00 to 13:14:59 is labeled `2019-1-1T13:00` (the T can optionally be a space). All timestamps are in local time to avoid a +1-hour shift in the load profile during daylight savings time (summer). To avoid missing and repeated timestamps, the winter-spring missing hour is filled with 1-hour persistence, and the summer-fall extra hour is removed. The solar production data, which normally comes in standard time, is then shifted ahead 1 hour during daylight savings time, such that the timestamps match the load. This treatment is important since an unintentional 1-hour shift in the data can have large consequences on the temporal alignment of load and solar peaks. Also, electric tariff TOU periods are defined by local, not standard time.

#### Simulations

One simulation solves the peak shaving problem for a month for a certain solar, battery, and load configuration. The result is a battery dispatch time series, one threshold value per TOU period, and a total cost for the month, $C_m$. The simulation process is explained in Fig. 2.2. The simulation is repeated for every month of data and for various different solar and battery configurations. The implementation is Python 3.11 in Windows 10 64-bit, on an Intel i9 CPU with 64 GB of RAM.

![Simulation Flowchart](img/blog/thesis/ch2/simulation-flowchart.png)
**Figure 2.2.** Simulation Flowchart. For each solar array case, battery capacity, and set of power thresholds, a single simulation is performed on the data 1 month at a time.

### Case Studies

Five case studies are simulated and analyzed, where each case is a solar array with a different configuration of typical south-facing solar modules and west-facing vertical bifacial modules. The first case is a base case and the cost reductions of the other four cases are referred to this. See Table 2.1.

**Table 2.1.** Case Studies. All cases have the same total number of modules, but in cases 2-5 some percentage of modules are oriented west and tilted vertically.

| N. | **Case Study** | Capacity | Azimuth | Tilt | Solar Prod. |
| --- | --- | --- | --- | --- | --- |
|  |  | $(kW_p)$ |  |  | ($MWh$) |
| 1 | **South 20° (base)** | 129 | South | 20° | 151.7 |
| 2 | **25% West 90°** | 97 | South | 20° | 146.5 |
|  |  | 32 | West | 90° |  |
| 3 | **50% West 90°** | 64 | South | 20° | 141.1 |
|  |  | 64 | West | 90° |  |
| 4 | **75% West 90°** | 32 | South | 20° | 136.1 |
|  |  | 97 | West | 90° |  |
| 5 | **100% West 90°** | 129 | West | 90° | 131.0 |

The electric load time series is the same for each case and is measured EV charging power (“load") from the Caltech Adaptive Charging Network database at the Jet Propulsion Lab (JPL) in Pasadena, California [^t2-16]. EV charging session data were usually available as a 10-second-interval time series and was mean-downsampled to a 15-minute interval. For some sessions, the time series was not available and was instead estimated. The data range is from 2018-5-1 00:00 to 2019-2-28 23:45, so COVID-19 effects are not present.

The solar production time series is different for each case, and all were modeled from GOES satellite irradiance data[^t2-17]. The 5-minute interval multi-channel data are converted to irradiance by the FARMS [^t2-17] radiation model and tilted to the plane of arrival by the REST2 [^t2-18] model, producing irradiance components of direct normal irradiance (DNI), diffuse horizontal irradiance (DHI), and global horizontal irradiance (GHI). These functions are all implemented in the software System Advisor Model [^t2-19]. The electric tariff is also the same for each case and is typical for California, consisting of several different TOU periods and both energy and power prices. In defining the tariff we use "h14-16" to mean 14:00-15:59" and “24h" to mean 0:00-23:59. In parenthesis is the count of TOU periods for each season. Since the first "All seasons 24h" price of 26.07 $\$/kW$ applies to all hours of the day, any other TOU period’s power price must be summed with that base price. Electric tariff:

- **All seasons:** (1) 24h 26.07 \$/kW

- **Summer (Jun 1 - Sep 30):** (2) h0-14 & h23-0 0.132 \$/kWh, (3) h14-16 & h21-23 6.81 \$/kW & 0.159 \$/kWh, (4) h16-h21 32.90 \$/kW & 0.196 \$/kWh

- **Winter (Oct 1 - Feb 28/29):** (2) h0-16 & h21-0 0.132 \$/kWh, (3) h16-h21 2.22 \$/kW & 0.172 \$/kWh

- **Spring (Mar 1 - May 31):** (2) h9-14 0.079 \$/kWh, (3) h0-h9 & h14-16 & h21-0 0.132 \$/kWh, (4) h16-h21 2.22 \$/kW & 0.172 \$/kWh

Prices are highest in the summer and lowest in the spring, with the highest prices associated with the 16:00-21:00 period. This late afternoon and evening window is specifically when production from a typical South-facing 5 to 30° tilt is in a steep decline due to cosine losses.

### Results

The peak shaving methodology produces a retail electric cost for each of the 10 months of data. See Fig. 2.3 sums up the cost for each month and compares across case studies. The costs monotonically decrease with battery capacity as expected because every marginal unit of added battery energy capacity allows the algorithm to hold a power threshold for longer, and since each battery is rated for 1 C at charging and discharging, the battery will also have more power capacity to achieve lower thresholds relative to the same size peak. Fig. 2.4 shows that the 100% West 90° array achieves a lower total cost than the baseline South 20°. All three combination arrays achieve a lower cost for all battery capacities up to 200 $kWh$, with a maximum reduction of \$1422 (6.7%) relative to the South 20° with a 100 $kWh$ battery. The largest percentage improvement of 7.10% (\$1208) occurs for the same array and a 150 $kWh$ battery. The absolute cost reduction is likely more important than the relative reduction since it would be treated directly as revenue in a cash flow analysis to determine the economic performance of a given battery.

The benefit of vertical bifacial modules can be seen when comparing the simulated battery charge and discharge time series data. An example day (June 6) of peak shaving is chosen for the 100% West 90° case in Fig. 2.5, which is presented here as a clearer graphical example than the better-performing 50% West 90° array. For both cases, June 6 is the limiting day for the month, when the battery reaches a technical limit, in these cases zero SOC. This is likely due to a particularly large evening peak load event from approximately 17:30 to 21:30, with a maximum power of 56 $kW$ and total energy of 201 $kWh$. For these simulations, the battery capacity is 125 $kWh$ nominal and 112.5 $kWh$ after losses, and as specified the battery will charge and discharge at a maximum of 1 C or 125 $kW$. The base case of South 20° overproduces in the middle hours of the day and solar is exported to the network starting around 12:00. During the peak load event the South 20° only produces 18.8 $kWh$ whereas the 100% West 90° array produces 104 $kWh$. In each case the battery charges to 100% (125 $kWh$) before the evening peak load event. The result is that the evening net load peak in the 100% West 90° case starts later and contains less energy, though it reaches the same maximum power. Due to this the battery in the 100% West 90° case can hold the site load to a lower threshold in $kW$, which is directly proportional to reducing the retail electric cost. During the expensive Peak TOU period of 14:00-21:00, the base South 20° case only achieves a low threshold of 13.0 $kW$, whereas the 100% West 90° case holds a threshold of 3.1 $kW$ in the same period, a 76% improvement. The retail electric cost isn’t defined for only one day out of a typical month, since the power portion of the cost is calculated on the monthly peak. However if June 6 was the only day of the month with non-zero load the total cost would be \$983 for the South 20° case and \$560 for the 50% West 90° case, which is a 43% reduction.

The largest cost reduction is \$1422 for the 50% West 90° case and 100 $kWh$ battery. Note that the largest reduction in retail cost may not be the best solution economically, since the 25 $kWh$ battery achieves 65% of the cost reduction at 20% of the battery energy capacity, which is roughly proportional to capital cost.

A sensitivity analysis on the size of the solar array is performed with the results in Fig. 2.6 and Table 2.2. The total retail cost decreases monotonically with the larger solar capacities and the cost reduction increases by a factor of 10 from the smallest to largest solar capacity. This result is expected since the larger capacities create a more pronounced difference between the late afternoon production of the two arrays and the peak shaving strategy translates into lower power thresholds for the cases with some portion of the array in the 100% West 90° orientation. The 50% West 90° case performs best in the first four solar capacities at which point, for the first time, the best performing case is one where the majority of the modules are in the 100% West 90° orientation (75%). However, the difference of \$19 is not substantial. At larger solar capacities the cost reductions for each case study are both larger in magnitude and closer together, however, the increase in cost reduction is clearly less than linear with solar capacity. This suggests a diminishing returns problem where, after a certain capacity of 100% West 90° modules is met, the additional South 20° and 100% West 90° modules are providing energy when the battery is already at 100% SOC.

![Total Retail Electric Cost](img/blog/thesis/ch2/total-cost.png)
**Figure 2.3.** Total Retail Electric Cost. Costs are calculated for each case study and a sensitivity analysis is performed on battery capacity ($kWh$). Below 150 kW the South 20° and 100% West 90° arrays have similarly high total costs, whereas the three combination arrays are somewhat grouped a few percent below. Above 150 kW the total costs for each case diverge somewhat, with the South 20° base case attaining the lowest cost for the 400 $kWh$ battery and larger.

![Reduction in Total Retail Cost is likely the most important metric for evaluating the peak shaving efficacy since it can be directly used as](img/blog/thesis/ch2/total-cost-reduction.png)
**Figure 2.4.** Reduction in Total Retail Cost is likely the most important metric for evaluating the peak shaving efficacy since it can be directly used as revenue in a cash flow analysis to calculate economic performance. The combination of the 50% West 90° array and 100 $kWh$ battery achieved the largest cost reduction of \$1422 (6.7%) over the 10-month data period.

![Single Day of Peak Shaving (West 90° array)](img/blog/thesis/ch2/single-day-of-peak-shaving-west.png)
**Figure 2.5.** Single Day of Peak Shaving (West 90° array). The 100% West 90° case shifts production to the late afternoon, reducing the evening load energy and thereby the Peak period threshold to 7.7 $kW$, 42% lower than the South 20° array.

**Table 2.2.** Solar Capacity Sensitivity Results. This analysis is based on a reduction in total retail cost relative to the base South 20° case. While the 50% West 90° array continues to achieve the highest cost reduction, the battery capacity increases from 25 $kWh$ to 125 $kWh$.

| **Solar Capacity** $(kW_p)$ | **Best Case for Cost Reduction** | **Best Case Cost Reduction $(\$)$** | **Best Case Battery Capacity** $(\$)$ |
| --- | --- | --- | --- |
| 64.4 (0.5x) | 50% West 90° | 260 | 25 |
| 128.8 (1.0x) | 50% West 90° | 1422 | 100 |
| 193.2 (1.5x) | 50% West 90° | 2211 | 125 |
| 257.6 (2.0x) | 75% West 90° | 2579 | 125 |

![Larger solar capacities monotonically reduce the cost for all cases, but the base case South 20° only marginally increases production during](img/blog/thesis/ch2/total-cost-reduction-solar-sensitivity.png)
**Figure 2.6.** Larger solar capacities monotonically reduce the cost for all cases, but the base case South 20° only marginally increases production during late afternoon peaks when the energy is needed.

The battery capacities increase from 25 $kWh$ up to 125 $kWh$ across the solar sizes, which is an unexpected finding. Despite the extra capacity the 100% West 90° case in Fig. 2.7 is still mostly unable to affect the peak power of the evening peaks, and thus both the base South 20° and combination array cases have a similar maximum power to shave. Indeed the average of the monthly peak net load values is 74.5 $kW$ for the South 20° 2.0x case and 74.7 $kW$ for the 100% West 90° 2.0x case. However, when increasing the solar to 2.0x, the energy under the net load time series during the 17:00 to 22:00 period decreases by only 164 $kWh$ for the South 20° versus 886 $kWh$ for the 100% West 90° case. With more solar production in the evening peak, the optimizer is able to pursue driving the "Peak" TOU period to zero, which has a large economic benefit. This is unachievable with the small battery capacities and is more difficult without the late afternoon solar production of the 100% West 90° modules. Indeed a large 200 $kWh$ battery is required to achieve the first 0 $kW$ "Peak" period threshold in the South 20° case for all solar capacities. Rather, the 100% West 90° case achieves a 0 $kW$ Peak period threshold with the 150 $kWh$ battery at 100% solar capacity and with the 125 $kWh$ battery at 2.0x solar capacity.

![Weekly Overlaid Load and Solar Power](img/blog/thesis/ch2/weekly-load-solar.png)
**Figure 2.7.** Weekly Overlaid Load and Solar Power. The entire 10-month time series of EV charging load, Solar 20°, and 100% West 90° are superimposed on a weekly basis, beginning on Monday. The 100% West 90° case provides a clearer graphical example than the better-performing cases.

### Conclusions

The case studies are evaluated by the retail electric cost reduction relative to a base case of 100% South 20° (0% of modules are West 90°). The best-performing case is 50% West 90°, achieving a reduction in the total retail cost of energy of \$1422 (6.7%) with a 25 $kWh$ battery. While a vertical-bifacial array might have some benefit over the base case with no storage battery, solar power is inherently stochastic and therefore a single day of low solar can "set the peak of the month," which is multiplied in these case studies by a large power price during summer months especially. However, an interesting finding is that only a relatively small battery (25 $kWh$) relative to the load (maximum 117 $kW$) is required to fill the holes caused by the stochastic solar power profile.

When solar is increased to twice the net-zero capacity the best-performing case is 75% West 90° with a cost reduction of \$2579 (16.1%) with a 125 $kWh$ battery. The best percentage cost reduction overall is 20.0%. Generally, a larger solar capacity favors the vertical-bifacial arrays because the increase in the late afternoon is proportional to the solar capacity, but for the base case 0% West 90° array the production is near zero at that time (so a proportional increase is still quite small).

Confidence in the results presented is medium-high given the use of true EV charging measurements, a robust Newton-Raphson gradient descent optimizer, a true electric tariff appropriate for the load site and solar data location, and sensitivity analyses performed on two variables.

Future work should expand to other load data, include dynamic price for energy exported, utilize true solar production measurements, improve the battery state of charge estimation such as in [^t2-20], perform simulations using forecasting load such as in [^t2-21], and test with hardware in the loop at the Politecnico di Milano MG2Lab microgrid.

## Value of Forecasting

Energy optimization relies heavily on accurate forecasts of electric load, dynamic prices, and renewable energy generation. From large power systems to small building microgrids, peak load events or sudden drops in solar generation can be mitigated with control actions such as demand response or dispatchable generation such as energy storage. However, depending on the control action, the cost of inaction, and other variables such as market opening and closing times, forecasting is required to anticipate the changes in load or generation, for instance by having enough SOC in energy storage.

In a forecast-and-optimizer EMS approach, errors in forecasts can significantly impact the performance of downstream decision-makers. Therefore this work simulates several statistically diverse forecasts in an optimal EMS to evaluate the effect of forecast error on the system’s performance.

### Electric Load Forecasting

Electric load forecasting is likely the oldest forecast in power systems. Recently short-term forecasts, on the order of hours to a few days, have been very important in supporting stable and efficient real-time market and operational decisions such as managing transmission congestion and informing market participants of their day-ahead bidding strategies.

Techniques for load forecasting include traditional statistical methods such as SARIMA (seasonal autoregression with integrated moving average), but modern ML approaches like recurrent neural networks (RNNs) may improve typical error metrics as in [^t2-22] and [^t2-23]. Load forecasting errors can be inherent to the model or arise from various exogenous sources, including sudden weather changes, economic activities, and random anomalies in consumer behavior. In [^t2-24] authors emphasize the importance of error decomposition, which involves breaking down the total forecast error into systematic and random components, to better understand and mitigate the sources of inaccuracies.

### Solar Power Forecasting

Solar PV can be said to reduce the net load in many power systems because it is almost always dispatched immediately, having a near-zero marginal cost. Therefore a discussion of load forecasting errors should also consider solar PV forecast errors, which are affected by factors such as cloud cover, different types and elevations of clouds, temperature, wind, and electrical or mechanical phenomena in the PV system such as cell degradation and soiling [^t2-25].

Statistical methods like ARIMA can be adapted for solar forecasting but often fall short in capturing the high variability. Instead, ML techniques, including ensemble methods and hybrid physically informed neural networks have shown improved performance as in [^t2-26] and [^t2-7].

![Simulation Flowchart](img/blog/thesis/ch2/flowchart.png)
**Figure 2.8.** Simulation Flowchart

### Error Analysis and Mitigation

Error analysis involves assessing the forecast accuracy using error metrics (EMs). Common non-categorical, deterministic forecasts are MAE, mean squared error (MSE) in (2.1), mean absolute percentage error (MAPE) in (2.15), and mean absolute scaled error (MASE) in (2.16), the last of which scales to a simple persistence benchmark. Rather for stochastic methods, metrics are required such as the prediction interval coverage probability (PICP) and prediction interval normalized average width (PINAW), which are not explicitly needed here. A common problem is forecast bias, the tendency to have a non-zero mean for all forecasted values or just during certain intervals. Large errors are also caused by out-of-sample physical phenomena, such as grid outages or extreme weather events. Extreme magnitude clusters can have a large impact on the EMS performance and be difficult to predict, especially if the events are quite rare [^t2-27].

$$
\begin{align}
\text{MSE} &= \frac{1}{N} \sum_{t=1}^{N} \big( Y_{forecast}(t) - Y_{true}(t) \big)^2 \tag{2.13} \\
\text{NMSE} &= \frac{MSE}{max(Y_{true})} \tag{2.14} \\
\text{MAPE} &= \frac{1}{N} \sum_{t=1}^{N} | \frac{Y_{forecast}(t) - Y_{true}(t)}{Y_{true}(t)}| \times 100\% \tag{2.15} \\
\text{MASE} &= \frac{\frac{1}{N}\sum_{t=1}^{N} |Y_{true}(t) - Y_{forecast}(t)|}{\frac{1}{N-M}\sum_{t=M+1}^{N} |Y_{true}(t) - Y_{true}(t-M)|} \tag{2.16}
\end{align}
$$

> Where $N$ is the number of samples, $t$ is the discrete time step, $Y_{true}$ is the measured value, $Y_{forecast}$ is the predicted value, and $M$ is the first (lowest value) seasonal period.

Mitigating forecasting errors involves both improving forecast models and developing strategies to manage uncertainty. Analysis in [^t2-28] of the M5 competition results show that the highest performance methods often use ensemble approaches, where multiple models are used to generate a range of possible outcomes, thus providing a measure of the forecast uncertainty. In [^t2-29] forecast uncertainty is mitigated with a strategy to minimize the starting SOC of a hot sodium nickel battery. Bayesian deep learning [^t2-30] and approaches that consider decision-making under risk may aid the final EMS or decision-maker when the uncertainty is measurable.

![Site One-Line Diagram](img/blog/thesis/ch2/one-line.png)
**Figure 2.9.** Site One-Line Diagram

This study’s novel contribution to the literature is the approach of manually adding disturbances to the perfect forecast to create and study specific error distributions. The methodology is robust due to the use of true measured 1-minute interval electric load, true measured 1-minute solar PV production, a thoroughly validated optimal EMS (ReOpt by the National Renewable Energy Lab) [^t2-31], a true retail electric tariff, and two modified tariffs to study the effects of price structures on the results. Simulation code and data are published on GitHub for reproducibility.

The rest of the chapter is organized as follows. In Methodology, the approach is described in detail. Next in Case Studies the specific problem and context are explained including data. Next Results are presented and discussed. And finally, Conclusions are drawn including the next steps for future work.

![Load Time Series](img/blog/thesis/ch2/weekly.png)
**Figure 2.10.** Load Time Series

### Methodology

The study approach is a series of computer simulations that consist of two steps, graphically depicted in Fig. 2.8. Each forecast-and-optimize simulation is performed on one year of time series data, solving the unit commitment problem for a behind-the-meter electric load, a co-located solar PV array, and a co-located storage battery. The only controllable asset is the storage battery, which can charge or discharge at any time step within its technical limits of maximum power and SOC. The following are some useful definitions:

- Load consumption: $L(i) \in \mathbb{R}_0^+ [kW]$

- Solar production: $S(i) \in \mathbb{R}_0^+ [kW]$

- Battery charge, discharge: $B_{c}(i), B_{d}(i) \in \mathbb{R}_0^+ [kW]$

- Battery net: $B(i) \in \mathbb{R} = B_{d} - B_{c}$

- Net load: $L_n = L - S$

- Site load: $L_s = L - S - B$

- True measured value: $y_t(i) \in \mathbb{R}_0^+$

- Forecasted value: $y_f(i) \in \mathbb{R}_0^+$

- Error: $\epsilon \in \mathbb{R} = y_f - y_t$

- Time series interval: $\Delta t \in \mathbb{R}^+ [h]$

#### Optimizer

The unit commitment problem is solved by a centralized optimizer which is capable of modeling the the controllable assets, in this case only the battery. There are two different and important cases to consider:

1.  **Perfect Forecasting.** When the perfect load forecast (true measured load) and perfect solar forecast (true measured solar) are simulated, the result is the theoretical optimal battery dispatch for that year of load and solar measurements.

2.  **Imperfect Forecasting.** If instead an imperfect load and solar forecast are provided, the result is the optimal battery dispatch as if those forecasts were the true values. In other words, the simulation finds a global minimum of retail electric cost believing the forecasted load and solar to be true. Assuming that the battery dispatch is not modified by the EMS in the presence of information about the true measurements, the imperfect forecasts result in a retail electric cost that is necessarily greater than or equal to the theoretical optimal given perfect forecasting.

**ReOpt.**

The optimizer in this study is ReOpt, a techno-economic DER planning tool, which is well-validated in the literature [^t2-32]. It performs optimal operation and sizing of DERs, although it is not intended as a real-time optimal EMS. However, to optimally size DERs it must solve the unit commitment problem for one to several dispatchable DERs, which is the central task of an EMS. It does so by constructing and solving a MILP which minimizes the life cycle cost of new and existing DERs from the perspective of the behind-the-meter DER owner. Binary decision variables are required, for instance, to prevent the battery from charging and discharging at the same time step.

Depending somewhat on the particular solver used, optimality of the solution is guaranteed for moderate complexity problem formulations due to a convex cost function and continuously differentiable, linear constraints [^t2-33]. Some disadvantages of ReOpt are the hourly interval which may contribute to errors relative to a real system ([^t2-34]), that forecasts cannot be updating in a rolling horizon manner, and some real-world losses are not considered such as battery heating and cooling.

ReOpt is both free and open source and is written using the JuMP library in the Julia programming language. It can be accessed accessed via an interactive web application, or a web API and Python script as in the case of this study.

![Error Distributions of Several Forecasts](img/blog/thesis/ch2/hist.png)
**Figure 2.11.** Error Distributions of Several Forecasts

#### Forecast Construction

Rather than train various traditional and ML models to predict a time series, in this work the forecasts are manually manipulated starting from the true time series. In this way, the shape of the forecast error can be controlled and the effect on the EMS performance can be studied.

1.  One hypothesis is that errors during peak load periods are especially harmful to the EMS performance, especially when the rate tariff contains a price on peak demand, also called a demand charge.

2.  A second hypothesis is that forecast errors during high energy prices are detrimental to EMS performance, especially in the absence of a demand charge.

These hypotheses can be tested by manipulating the original load vector, which is a perfect forecast, with a disturbance that is proportional to the load magnitude, the load magnitude squared, energy prices, or demand prices. Table 2.3 summarizes these constructed forecasts in rows 2 through 7, which are referenced as forecasts 2a through 7. Additionally, there is forecast 8 which is based on SP, defined in (2.17), with the $M$ season period equal to one week.

$$
\begin{align}
Y_{SP}(t) &= Y_{true}(t-M) \tag{2.17} \\
&\text{where lag value $M$ is the lowest-value seasonal period} \notag
\end{align}
$$

A linear scaling factor $k$ is fit and applied separately to each forecast such that the normalize mean absolute error (NAME), the MAE scaled by its max value, of each forecast is exactly 10 per unit (p.u.) or 10%. The value of 0.10 was determined experimentally to show a good spread of results: with a normalized mean absolute error (NMAE) in (2.2) too low all the forecasts would be nearly perfect and indistinguishable, and vice versa. The exceptions are that a perfect forecast will have an NMAE of zero, and a SP forecast is possibly more interesting without other disturbances since it is already a good benchmark forecast [^t2-35]. By forcing all the manipulated forecasts to have the same NMAE, any differences in the EMS performance can be attributed to the shape of the error distribution and not just the magnitude.

Because there are no regression or ML models to fit we don’t separate the data into train, validation, and test subsets.

![Case Study 1 Performance](img/blog/thesis/ch2/perf-lines.png)
**Figure 2.12.** Case Study 1 Performance

#### Performance Evaluation

A premise of this work is that the utility of a distributed energy forecast should be determined by how much it reduces the final retail electric cost compared to a benchmark. The operational electric cost here is defined as what a customer would pay on a bill, less any fixed charges and particularly difficult-to-model components of the tariff, such as the rolling annual demand charge. Revenue from selling extra solar energy to the grid will be represented as a negative cost. Each timestep in $L_s$ belongs to exactly one TOU period from 1 to $K$. Then each TOU period is assigned an energy buy price, demand charge price, and energy sell price. Equation 2.18 calculates the dot product of in-TOU-period site loads and prices for each period, as well as the maximum monthly site load for each TOU period, which is multiplied by the TOU period’s associated demand charge.

$$
\begin{align}
C_t,m & = \sum_{k=1}^K [p_{d,k,m} max(L^+_{site,k,m}) ... \notag \\
& + \sum_{k=1}^K (p_{e,k,m} L^+_{site,k,m}\Delta t) ... \notag \\
& + \sum_{k=1}^K (p_{r,k,m} L^-_{site,k,m}\Delta t) ] \tag{2.18} \\
\text{where:}& \notag \\
L_{site,k,m}^+(i) & \ge 0 \text{ and } L_{site,k,m}^-(i) \le 0\ \forall\ i \notag \\
k & \text{: TOU period} \notag \\
K & \text{: total TOU periods} \notag \\
m & \text{: month} \notag \\
C_t,m & \in \mathbb{R}^+ [\$] \text{: total monthly retail electric cost} \notag \\
p_{x,k,m} & \in \mathbb{R}^+ [\$/kW] \text{ or } [\$/kWh] \text{: price for TOU } k \notag \\
x \in & \{e:\text{energy},d:\text{demand},r:\text{revenue},t:\text{total} \} \notag
\end{align}
$$

![Case Study 1 Monthly Peaks](img/blog/thesis/ch2/monthly-peaks-lines.png)
**Figure 2.13.** Case Study 1 Monthly Peaks

The two benchmarks in Table 2.3 are forecast 1, the perfect forecast, and forecast 9, a solar-only benchmark, which has no battery. With no controllable DERs there are no decision variables and no forecasting to be done. The perfect forecast is a theoretical optimal (lowest cost) that can’t be exceeded. The solar-only case should represent a low benchmark: an optimal EMS controlling a battery should be able to perform better than if the battery wasn’t there at all.

$$
\begin{align}
P(C_x) [\%]= & \frac{C_x - C_{x,perfect}}{C_{x,solar-only} - C_{x,perfect}} \times 100\% \tag{2.19} \\
\text{where:}& \notag \\
C_x =& \text{ cost of forecast to be evaluated [\$]} \notag \\
C_{x,perfect} =& \text{ cost of perfect forecast [\$]} \notag \\
C_{x,solar-only} =& \text{ cost of solar-only benchmark [\$]} \notag \\
x \in & \{e:\text{energy},d:\text{demand},r:\text{revenue},t:\text{total} \} \notag
\end{align}
$$

These two book-end benchmarks suggest a normalized performance metric where a sample cost value $C$ lies in the range between the perfect forecast (1) and solar-only benchmark (9). This "performance" $P$ takes a value of 0% when the forecast cost is equal to the solar-only benchmark and a value of 100% when the forecast cost equals the theoretical optimal.

**Table 2.3.** Forecasts and Solar-Only Benchmark

| Forecast | Note | Definition | NMAE |
| --- | --- | --- | --- |
| 1 Perfect | Benchmark | $y_{perfect} = y_t$ | 0.0 |
| 2a Constant+ |  | $y_f = y_t + k$ | 0.1 |
| 2b Constant- |  | $y_f = y_t - k$ | 0.1 |
| 3a Linear+ |  | $y_f = y_t + ky_t$ | 0.1 |
| 3b Linear- |  | $y_f = y_t - ky_t$ | 0.1 |
| 4a Quad+ |  | $y_f = y_t + ky_t^2$ | 0.1 |
| 4b Quad- |  | $y_f = y_t - ky_t^2$ | 0.1 |
| 5a Energy+ | Prices | $y_f = y_t + kp_e$ | 0.1 |
| 5b Energy- | Prices | $y_f = y_t - kp_e$ | 0.1 |
| 6a Demand+ | Prices | $y_f = y_t + kp_d$ | 0.1 |
| 6b Demand- | Prices | $y_f = y_t - kp_d$ | 0.1 |
| 7 Random | Gaussian | $y_f = y_t + X$ | 0.1 |
| 8 Persist | 7 day | $y_{persist} = y_t(i-168)$ | 0.033 |
| 9 Solar Only | Benchmark | No forecast | n/a |

**Table 2.4.** Retail Electric Tariff

| Period | Hours | Buy Prices | Buy Prices | Sell Price |
| --- | --- | --- | --- | --- |
|  |  | (Jun 1 - Sep 30) | (Oct 1 - May 31) | (all months) |
| Off-peak | 0:00-9:00, | 0.056 \$/kW | 0.056 \$/kW | 0.050 \$/kWh |
|  | 21:00-0:00 |  |  |  |
| Peak | 9:00-21:00 | 0.075 \$/kWh, | 0.070 \$/kWh, | 0.050 \$/kWh |
|  |  | 13 \$/kW | 11 \$/kW |  |

**Table 2.5.** Case Studies

|  | Tariff | Modifications |
| --- | --- | --- |
| CS1 | Retail Electric Tariff (Table 2.4) |  |
| CS2 | Retail Electric Tariff (Table 2.4) | All \$/kW prices = 0 |
| CS3 | Retail Electric Tariff (Table 2.4) | Sell price = CA NEM3.0 |

**Table 2.6.** Case Studies 1-3: Forecasts vs Performance

| Forecast | CS1 |  |  |  | CS2 |  |  | CS3 |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  | $P_{Ce}$ | $P_{Cd}$ | $P_{Re}$ | $P_{Ct}$ | $P_{Ce}$ | $P_{Re}$ | $P_{Ct}$ | $P_{Ce}$ | $P_{Cd}$ | $P_{Re}$ | $P_{Ct}$ |
| 1 Perfect | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 | 100 |
| 2a Constant+ | 65 | 100 | -21 | **93** | 54 | -49 | 76 | 65 | 100 | -23 | **89** |
| 2b Constant- | 85 | 100 | 93 | **94** | 85 | 93 | 84 | 85 | 100 | 92 | **94** |
| 3a Linear+ | 66 | 89 | -18 | 87 | 55 | -45 | 77 | 66 | 89 | -19 | 82 |
| 3b Linear- | 84 | 93 | 94 | 89 | 84 | 94 | 82 | 84 | 93 | 93 | **89** |
| 4a Quad+ | 67 | 76 | -12 | 79 | 58 | -36 | 78 | 67 | 76 | -12 | 75 |
| 4b Quad- | 79 | 78 | 95 | 77 | 79 | 95 | 75 | 79 | 78 | 94 | 78 |
| 5a Energy+ | 59 | 100 | -35 | **92** | 44 | -75 | 69 | 59 | 100 | -37 | 87 |
| 5b Energy- | 78 | 100 | 93 | 90 | 78 | 93 | 75 | 78 | 100 | 92 | **90** |
| 6a Demand+ | 48 | 00 | -53 | 88 | 100 | 100 | **100** | 48 | 100 | -57 | 82 |
| 6b Demand- | 38 | 99 | 94 | 70 | 100 | 100 | **100** | 37 | 99 | 89 | 70 |
| 7 Random | 71 | 34 | 22 | 53 | 67 | 10 | 79 | 73 | 21 | 25 | 45 |
| 8 Persist | 90 | 55 | 73 | 70 | 87 | 65 | **92** | 90 | 55 | 73 | 70 |
| 9 Solar | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |

### Case Studies

Three case studies are built on the same building load data (Fig. 2.10) and are presented in Table 2.5, each with a different tariff structure but all with the same forecasts, benchmarks, and simulated DERs and site. The base tariff in Table 2.4 is only slightly simplified compared to the in vivo one, due to limitations of ReOpt in including a rolling annual demand charge on the cost function. This would only add marginally to the demand cost: 0.056 \$/kW compared to 11 and 13 \$/kW for Winter and Spring, respectively. In the second case study all demand charges are zeroed to see how errors affect the EMS in two very different objective functions: the first with a strong incentive to shave peaks, and the second not. In the third case study the demand charges are left intact but instead of a fixed solar export (sell to grid) price of 0.05 \$/kWh, the California NEM3.0 price is used, which is a time-varying price based on the wholesale market price. Due to the famous duck curve and the need for late summer evening generation, prices in NEM3.0 can reach over 3 \$/kWh.

In all three case studies, only the load forecast is manipulated according to Table 2.3. Since solar PV has zero marginal cost it is always dispatched except for technical reasons for curtailment. Therefore the unit commitment problem can be reframed not as dispatching solar PV and storage to minimize the cost of electricity incurred by the load $L$, but instead as dispatching storage to minimize the cost of net load $L_n=L-S$. Now a positive error in the load forecast is identical to a negative error in the solar forecast, and vice versa. Furthermore, the combination of a positive load error and negative solar error can be reframed as the combined magnitude error in the net load.

The NMAE of all forecasts is equal to 0.10 except for the perfect forecast which is 0, SP which is 0.033, and the solar-only benchmark which has no forecast.

The site in the case studies is a medium-sized municipal building in northern Wisconsin, USA. The site has previously installed solar PV and energy meters which capture 1-minute time series data. For the purpose of this study, the battery and EMS are just abstractions. The simulations should somewhat accurately model power flows and battery charge and discharge of the site in Fig. 2.9. Conductor and transformer losses are estimated as a constant loss percentage, and real power reduction due to fluctuating power factors is not considered.

### Results

The error distributions in Fig. 2.11 reflect the intention to have different positive and negative forecast biases and to cluster the errors near peak values. In the 2a and 2b Constant forecasts, the errors take a single positive or negative value to the constant positive or negative offset (not shown in the image).

The final calculated costs for case study 1 in Fig. 2.12 (sorted in order of increasing $P_{Ct}$) show that demand cost $P_{Cd}$ is a good predictor of total cost. In fact, the Pearson correlation between the two is 0.94, whereas energy cost $P_{Ce}$ only correlates at 0.74 and revenue $P_{Re}$ is uncorrelated at 0.14. The Constant and Energy price forecasts are likely the best performing because both have fairly evenly distributed errors throughout the day, whereas Linear, Demand, and Quadratic forecasts focus the errors around load peaks or high demand prices.

An unexpected finding is that the worst-performing constructed forecast for a non-zero power price is the Random Gaussian disturbance ($P_{Cd}$ of 34% in Table 2.5). This is due to the forecast not predicting many of the peak load events, any of which can set a fairly high peak of the month and therefore a high demand charge $C_d$ of the month. By comparison, the best-performing forecasts for $P_{Cd}$ (Constant +/-, Energy +/-, and Demand-) are those with the most constant error distributions in time, meaning that the forecasts temporally predict peaks well but not the magnitude. It’s apparent from studying Fig. 2.13 that the peak power is reduced (comparing Solar only to Perfect) by about 10 kW in winter and 20-30 kW in summer, which are not large values compared to the 100 kW 200 kWh battery simulated. The battery therefore has some buffer, or margin, available to effectively shave peaks as long as it is dispatched at 10-30 kW for a period that envelopes the true peak. This is to say that detecting the exact peak magnitude is not crucial to near-optimal demand charge reduction at this operating point.

This is confirmed by case study 3 results, also deriving from a demand charge tariff, in Table 2.6 where the Random forecast is again the worst performer. Both case studies 1 and 3 have the same four forecasts near or above 90%: 2b Constant-, 2a Constant+, 5b Energy-, and 3b Linear-. Both case studies also have similar low performers: Random, Persist, and 6b Demand-, and in both forests the positive and negative bias forecasts don’t show obvious trends.

In case study 2 there is no demand charge, and now the energy cost $P_{Ce}$ correlates with the total cost at 0.92. Without the demand charge, a forecast with errors concentrated around high demand prices should be relatively error-free during the other times of the day, and indeed the two best performing models are 6a and 6b Demand+ and Demand-. Persist performs above 90% for the first time and Random is 79%, suggesting both of those error shapes are harmful to peak shaving.

### Conclusions

Analyzing and mitigating errors in electric load and solar forecasts are crucial for optimizing energy systems because of the decision maker downstream of the forecast. The initial investigation has discovered that several different load forecasts with identical NMAE can have extremely different performances in a simulated EMS. Advances in ML, synthetic data, and transfer learning offer promising improvements in forecast accuracy. However ongoing research is essential to develop the right forecasts and not generic ones, especially regarding peak shaving and peak load forecasting. An important finding is that a random Gaussian error distribution performs very poorly for a non-zero power price, suggesting that regression parameter fitting to minimize error in this way may suffer relative to other training or forecast methods.

The application of this work is in designing better forecasts for EMS operations. Whereas fitting SARIMA according to MSE could be effective in predicting day-ahead market prices, this study shows that a custom loss function should be used that emphasizes error reduction around peaks. Also, a given forecast with a higher statistical metric (such as MAE) might be preferable if the errors are more temporarily constant, even if there is non-zero bias.

Some limitations of the study are: not including typical forecast models like regression or neural networks, not separately considering load and forecasting errors, using a single battery capacity, and not using a rolling horizon approach. Therefore future work will include various trained load and solar forecast models and a complete rolling-horizon optimal EMS. Future forecasting efforts will use tools like custom loss functions, Kalman filtering, and decision-making under risk approaches to tune the forecast in the direction that is optimal for the EMS to reduce costs, as well as investigate the role of load vs solar forecast errors. Finally, the cost of carbon should be considered in a multi-objective optimization in addition to economic cost.

## References

[^t2-1]: T. Bobmann, I. Staffell, "The shape of future electricity demand: Exploring load curves in 2050s Germany and Britain", *Energy*, vol. 90, 2015. [doi](https://doi.org/10.1016/j.energy.2015.06.082)
[^t2-2]: A. Nespoli, A. Niccolai, E. Ogliari, G. Perego, E. Collino, D. Ronzio, "Machine learning techniques for solar irradiation nowcasting: Cloud type classification forecast through satellite data and imagery", *Applied Energy*, vol. 305, 2022. [doi](https://doi.org/10.1016/j.apenergy.2021.117834)
[^t2-3]: M. Uddin, M. F. Romlie, M. F. Abdullah, S. A. Halim, A. H. A. Bakar, T. C. Kwang, "A review on peak load shaving strategies", *Renewable and Sustainable Energy Reviews*, vol. 82, 2018. [doi](https://doi.org/10.1016/j.rser.2017.10.056)
[^t2-4]: E. Reihani, M. Motalleb, R. Ghorbani, L. S. Saoud, "Load peak shaving and power smoothing of a distribution grid with high renewable energy penetration", *Renewable Energy*, vol. 86, 2016. [doi](https://doi.org/10.1016/j.renene.2015.09.050)
[^t2-5]: J. Y. Lee, S. G. Choi, "Linear programming based hourly peak load shaving method at home area", *International Conference on Advanced Communication Technology, ICACT*, 2014. [doi](https://doi.org/10.1109/ICACT.2014.6778971)
[^t2-6]: A. S. Gazafroudi, et al., "Energy flexibility assessment of a multi agent-based smart home energy system", *2017 IEEE 17th International Conference on Ubiquitous Wireless Broadband, ICUWB 2017 - Proceedings*, vol. 2018-January, 2018. [doi](https://doi.org/10.1109/ICUWB.2017.8251008)
[^t2-7]: N. Matera, M. Longo, S. Leva, "Time-dependent photovoltaic performance assessment on a global scale using artificial neural networks", *Sustainable Energy, Grids and Networks*, vol. 38, pp. 101337, 2024.
[^t2-8]: D. Mazzeo, et al., "A user-friendly and accurate machine learning tool for the evaluation of the worldwide yearly photovoltaic electricity production", *Energy Reports*, vol. 9, pp. 6267-6294, 2023.
[^t2-9]: M. Zheng, C. J. Meinrenken, K. S. Lackner, "Smart households: Dispatch strategies and economic analysis of distributed energy storage for residential peak shaving", *Applied Energy*, vol. 147, 2015. [doi](https://doi.org/10.1016/j.apenergy.2015.02.039)
[^t2-10]: A. Niccolai, D. Franceschini, V. Cirimele, V. Apicella, B. Carambia, S. Leva, "Estimation of photovoltaic energy production from italian highways", *SyNERGY MED 2022 - 2nd International Conference on Energy Transition in the Mediterranean Area, Proceedings*, 2022. [doi](https://doi.org/10.1109/SyNERGYMED55767.2022.9941440)
[^t2-11]: A. Wallberg, C. Flygare, R. Waters, V. Castellucci, "Peak shaving for electric vehicle charging infrastructure—a case study in a parking garage in uppsala, sweden", *World Electric Vehicle Journal*, vol. 13, 2022. [doi](https://doi.org/10.3390/wevj13080152)
[^t2-12]: V. Castellucci, A. Wallberg, C. Flygare, "Potential of load shifting in a parking garage with electric vehicle chargers, local energy production and storage", *World Electric Vehicle Journal*, vol. 13, 2022. [doi](https://doi.org/10.3390/wevj13090166)
[^t2-13]: A. Dolara, G. Fazio, S. Leva, G. Manzolini, R. Simonetti, A. Terenzi, "Outdoor assessment and performance evaluation of opv modules", *IEEE Journal of Photovoltaics*, vol. 11, pp. 391-399, 2021.
[^t2-14]: E. Ogliari, A. Dolara, D. Mazzeo, G. Manzolini, S. Leva, "Bifacial and monofacial PV systems performance assessment based on IEC 61724-1 standard", *IEEE Journal of Photovoltaics*, 2023.
[^t2-15]: B. C. Truong, et al., "Applications of the newton-raphson method in decision sciences and education", *Advances in Decision Sciences*, vol. 23, 2019. [doi](https://doi.org/10.47654/v23y2019i4p52-80)
[^t2-16]: Z. J. Lee, et al., "Adaptive charging networks: A framework for smart electric vehicle charging", *IEEE Transactions on Smart Grid*, vol. 12, 2021. [doi](https://doi.org/10.1109/TSG.2021.3074437)
[^t2-17]: M. Sengupta, Y. Xie, A. Lopez, A. Habte, G. Maclaurin, J. Shelby, "The national solar radiation data base (NSRDB)", *Renewable and Sustainable Energy Reviews*, vol. 89, 2018. [doi](https://doi.org/10.1016/j.rser.2018.03.003)
[^t2-18]: C. A. Gueymard, "REST2: High-performance solar radiation model for cloudless-sky irradiance, illuminance, and photosynthetically active radiation–validation with a benchmark dataset", *Solar Energy*, vol. 82, pp. 272-285, 2008.
[^t2-19]: N. Blair, et al., "System advisor model (SAM) general description (version 2017.9. 5)", National Renewable Energy Laboratory (NREL), Golden, CO (United States), 2018.
[^t2-20]: P. Eleftheriadis, S. Giazitzis, S. Leva, E. Ogliari, "Transfer Learning Techniques for the Lithium-Ion Battery State of Charge Estimation", *IEEE Access*, vol. PP, pp. 1, 2023. [doi](https://doi.org/10.1109/ACCESS.2023.3337215)
[^t2-21]: M. Wood, E. Ogliari, A. Nespoli, T. Simpkins, S. Leva, "Day ahead electric load forecast: A comprehensive LSTM-EMD methodology and several diverse case studies", *Forecasting*, vol. 5, 2023. [doi](https://doi.org/10.3390/forecast5010016)
[^t2-22]: M. Wood, E. Ogliari, A. Nespoli, T. Simpkins, S. Leva, "Day ahead electric load forecast: A comprehensive LSTM-EMD methodology and several diverse case studies", *Forecasting*, vol. 5, pp. 297-314, 2023.
[^t2-23]: S. Matrone, E. Ogliari, A. Nespoli, S. Leva, "Electric vehicle supply equipment day-ahead power forecast based on deep learning and the attention mechanism", *IEEE Transactions on Intelligent Transportation Systems*, 2024.
[^t2-24]: T. Hong, P. Pinson, S. Fan, H. Zareipour, A. Troccoli, R. J. Hyndman, "Probabilistic energy forecasting: Global energy forecasting competition 2014 and beyond", *International Journal of forecasting*, vol. 32, pp. 896-913, 2016.
[^t2-25]: S. Leva, A. Dolara, F. Grimaccia, M. Mussetta, E. Ogliari, "Analysis and validation of 24 hours ahead neural network forecasting of photovoltaic output power", *Mathematics and computers in simulation*, vol. 131, pp. 88-100, 2017.
[^t2-26]: D. Yang, J. Kleissl, C. A. Gueymard, H. T. Pedro, C. F. Coimbra, "History and trends in solar irradiance and PV power forecasting: A preliminary assessment and review using text mining", *Solar Energy*, vol. 168, pp. 60-101, 2018.
[^t2-27]: P. Cirillo, N. N. Taleb, "Tail risk of contagious diseases", *Nature Physics*, vol. 16, pp. 606-613, 2020.
[^t2-28]: S. Makridakis, E. Spiliotis, V. Assimakopoulos, "Predicting/hypothesizing the findings of the M5 competition", *International Journal of Forecasting*, vol. 38, pp. 1337-1345, 2022.
[^t2-29]: S. Grillo, M. Marinelli, S. Massucco, F. Silvestro, "Optimal management strategy of a battery-based storage system to improve renewable energy integration in distribution networks", *IEEE Transactions on Smart Grid*, vol. 3, pp. 950-958, 2012.
[^t2-30]: M. Sun, T. Zhang, Y. Wang, G. Strbac, C. Kang, "Using bayesian deep learning to capture uncertainty for residential net load forecasting", *IEEE Transactions on Power Systems*, vol. 35, pp. 188-201, 2019.
[^t2-31]: T. Simpkins, et al., "REopt: A Platform for Energy System Integration and Optimization", vol. Volume 2: Economic, Environmental, and Policy Aspects of Alternate Energy; Fuels and Infrastructure, Biofuels and Energy Storage; High Performance Buildings; Solar Buildings, Including Solar Climate Control/Heating/Cooling; Sustainable Cities and Communities, Including Transportation; Thermofluid Analysis of Energy Systems, Including Exergy and Thermoeconomics, 2014. [doi](https://doi.org/10.1115/ES2014-6570)
[^t2-32]: S. Mishra, et al., "Computational framework for behind-the-meter DER techno-economic modeling and optimization: REopt lite", *Energy Systems*, vol. 13, pp. 509-537, 2022.
[^t2-33]: O. Ogunmodede, K. Anderson, D. Cutler, A. Newman, "Optimizing design and dispatch of a renewable energy system", *Applied Energy*, vol. 287, pp. 116527, 2021.
[^t2-34]: O. Omoyele, et al., "Impact of temporal resolution on the design and reliability of residential energy systems", *Energy and Buildings*, pp. 114411, 2024.
[^t2-35]: R. J. Hyndman, others, "Another look at forecast-accuracy metrics for intermittent demand", *Foresight: The International Journal of Applied Forecasting*, vol. 4, pp. 43-46, 2006.

# Making Better Forecasts: ELBA

*PhD Thesis · Michael Wood · Politecnico di Milano · **Oct 2025***

> The first principle is that you must not fool yourself — and you are the easiest person to fool.
>
> — *Richard Feynman , Cargo Cult Science, 1974*

This chapter follows the development of the ELBA load forecaster specifically for the MG2Lab EMS’s rolling horizon MILP optimizer with a cost function defined by the day-ahead Italian National Unified Price (both buy and sell). The forecaster is therefore both highly tuned to this specific problem, and also capable of being adapted to different optimizers and cost functions.

One example of adapting ELBA to a different problem is a larger scale load, such as an entire distribution system. Every aspect of this research methodology assumes that only consumption is being forecasted. Often distribution system load is measured at a primary substation, and therefore any distributed renewables like solar PV or wind power are hidden in the data. A high performing forecaster would then almost certainly aim to forecast directly the renewable generation, if the approximate combined capacity and type is known, or possibly use other data features and decomposition techniques to separately model the true consumption and renewable production. Large, purely black box statistical or ML models are also a possibility.

To adapt the algorithm here to a distribution system forecast the methodology would shift somewhat to depending more on other features, like an irradiance forecast from a numerical weather prediction (NWP) model. This would possibly result in a more complicated cross-validation and hyperparameter tuning process. So while the adaptation is very possible, it is not already done.

## Seasonal Persistence

Studying the forecasting literature often leads to a timeless saying: it is often more difficult than expected to beat a simple persistence forecast. This could be especially true with complex ML models, which can be difficult to train and prone to overfitting. After some number of epochs trying to beat SP the idea came to me that if persistence is often quite good, then it should be a useful feature or even the basis for an advanced benchmark, like smart persistence solar power forecasting.

### A Better Benchmark

A *benchmark* is defined by Merriam-Webster as “something that serves as a standard by which others may be measured or judged". In forecasting and energy management research, the benchmark should a method which is simple to explain and reproduce and hopefully is a common benchmark method in the literature. Benchmarks which are very uncommon or difficult to reproduce make comparison to other methods in the literature difficult. It’s also possible that a complex and poorly implemented, or simply inadequate, benchmark can artificially prop up the relative performance of a proposed method.

Rob Hyndman, author of the well-cited book *Forecasting: principles and practice* [^t3-1] and recent Editor in Chief of *The International Journal of Forecasting* (impact factor 6.9), writes in [^t3-2] that naive persistence (NP) in (3.1), or SP for seasonal data, is the benchmark to beat. In fact, he writes that many manuscripts are rejected from *The International Journal of Forecasting* solely because they don’t compare the proposed method against an adequate benchmark. He proposed an error metric called MASE which in (2.16) shows to scale the absolute errors by the *mean of the persistence forecast error for that timestep*. This works for non-seasonal time series also, where the seasonal period is just 1 time step.

$$
\begin{align}
Y_{NP}(t) &= Y_{true}(t-1) \tag{3.1} \\
& \text{Where $Y_{true}(t)$ is the actual value at time $t$.} \notag
\end{align}
$$

This is mathematically equivalent to the MAE of the forecast divided by the MAE of SP. Therefore the principle of MASE can be used if calculating skill score with SP as the benchmark (denominator in skill score). Skill score ("skill") for non-categorical error metrics like MAE is defined in (3.2).

$$
\text{Skill}_{MAE} = 1 - \frac{\text{MAE}_{\text{forecast}}}{\text{MAE}_{\text{benchmark}}} \tag{3.2}
$$

Therefore, in this work Hyndman’s suggestion is implemented although in the form of MAE and skill. As discussed elsewhere, skill can be calculated based on other metrics too, like MSE or categorical accuracy (1 if the correct category is chosen, 0 if not, useful in predicting the load peak hour). The forecasts most likely to generalize well probably will perform best on several different metrics.

What if there are multiple seasonalities in the data? This isn’t made clear in the MASE definition or Hyndman’s other publications. I asked for his clarification via his blog, *Hyndsight*, and he quickly replied that for multiple seasonalities the first (lowest time resolution) seasonality should be used for $M$ in (2.16).

### Advanced Persistence

The usefulness of SP doesn’t need to stop at being a good benchmark. With a few improvements it could become an efficient feature for other more complex models or possibly a standalone competitive forecaster, but with the advantages of being highly computationally efficient and easily explainable. To maintain these positive attributes, tempting algorithms such as unsupervised clustering or quartile regression are avoided.

Managing holidays and multiple weekly seasonality are presented differently below, but the the ultimate goal is simply to find subsets of similar data and perform persistence separately on each subset.

#### Multiple Seasonality

An effective way to improve persistence is considering holidays, which are often called *cyclic* not seasonal because the period may not be fixed, such as Easter falling on different days of different years. If a building load has high weekly seasonality, $M$ is chosen to be one week. But if, for example, a holiday occurs on Monday, May 1, then the one-week persistence for Monday, May 8 will be quite inaccurate. The accuracy will be improved by labeling holidays, either manually or automatically according to a database like the python `holidays` package, and then excluding them from the persistence forecast. Instead of persisting May 1 to May 8, the forecaster will persist Monday, April 24 as the May 8 forecast. If the day to be forecasted is a holiday, then the forecaster simply goes back to the most recently holiday, or possibly the same holiday from a previous year, whichever results in a lower global MAE on the training data.

Another improvement to SP can be separately managing multiple seasonalities, such as daily and weekly, which are common in many municipal, industrial, and commercial facilities. Ignoring holidays for a moment, the method is simple: create a subset $Y_S \in \{Y\}$ of the load data for each seasonality present, and separately calculate the persistence forecast depending on the subset of the forecasted day. For example with daily and weekly seasonality, Monday through Friday could be assigned to the week (business) days subset $Y_{bus}$. Instead, typical weekend or non-business days (Sunday in some countries, or Saturday and Sunday in others) are assigned to the subset $Y_{non}$. The persistence lag for $Y_{bus}$ is one day, meaning persistence will look back 24 hours within that subset, excluding non-business days. The $Y_{non}$ subset functions similarly. If a future time step is a business day (e.g. Monday, May 1 12:00), use the $Y_{bus}$ subset, otherwise the $Y_{non}$ subset. Holidays or additional seasonalities (e.g. sub-daily for industrial processes, bi-weekly for some municipal schedules) are simply added as further subsets.

**Table 3.1.** Multiple Seasonal Persistence Forecast Comparison for A Municipal Building Load

| **Seasonality** | 1d | 7d | 1d/7d | 1d/7d/holidays |
| --- | --- | --- | --- | --- |
| **NMAE** | 4.78% | 3.39% | 2.79% | 2.70% |

In Table 3.1 the persistence forecast error is improved substantially from the 1 day to 7 day seasonality and again to the multiple 1 day / 7 day approach described above. However, in this case, separately treating holidays makes only a small further improvement. The best multiple seasonal persistence (MSP) forecast in Table 3.1 is a 20.4% improvement over the 7 day SP benchmark, which could be considered excellent cost-benefit performance considering the model’s simplicity. For context, in this research skills from 20% to 80% are common when using the SP benchmark.

#### Probabilistic Persistence

Persistence benefits from the assumption that the best information about the near future values of a time series come from the near past values. Put mathematically, the autocorrelation function tends to decrease away from 1.0 at lag=0, although not monotonically due to seasonality in the data. This becomes less true the closer a time series is to a random walk. Therefore for highly stochastic time series, such as residential load, standard error metrics like MAE and MSE can improve substantially when persistence is given a probabilistic component. Also, depending on the decision maker, forecasting with uncertainty can be beneficial to final outcomes such as cost of energy.

A persistence model with only one parameter is quite deterministic in nature. However, a data-driven approach to understanding uncertainty is to build a random variable $E$ of all the model residuals $e_t$ ($e = \hat y - y$) over time. Then for every time step $t$ the Probability Density Function (PDF) of $E$ is shifted to the right along the number line by $\hat y_t$ (if $\hat y_t>0$, otherwise to the left). This creates a forecasted random variable we can call $\hat Y_t$ valid only at time $t$. To extract a single forecasted value, one simply takes the expected value of $\hat Y_t$. Note this is effectively just the expected value of $E$ plus $\hat y_t$. To include more of the concept of persistence, only the most recent $M$ measurements could be used to build $E$, such as the past 30 days. This method was implemented as a benchmark forecast in [^t3-3] and is explained further in the [Peak Load Forecasting](#thesis-3-making-better-forecasts-elba/peak-load-forecasting) section, with the only modification being that the time series was either daily peak load power or hour. Called simply "Probabilistic" in Table 3.9, the peak hour accuracy was better than SARIMA in both the residential and industrial case studies.

For seasonal time series data a more effective approach is to group the model residuals by a short time interval, for instance by hour of day ($h_d$) or week ($h_w$). If the interval $dt$ is 1 hour then the number of groups is $m = \frac{T_m\text{[h]}}{dt\text{[h]}}$ where $T_m$ is the seasonal period. For daily seasonal data groups are then ($h_d\in\{0,1,2,...23\}$). For data that also – or only – has weekly seasonality, the interval could be hour of week ($h_w\in\{0,1,2,...167\}$). The reason to not continue past the seasonal period is that the patterns begin to repeat themselves at $h=0$. In this manner a different residual’s random variable $E^{(h)}$ is built for each hour of the day or week, as in $E^{(0)}$, $E^{(1)}$, up to $E^{(23)}$ or $E^{(167)}$. This creates a distribution of uncertainty that changes throughout the seasonal period. Similarly to the non-seasonal approach, there is probably a benefit to limiting $E$ to only the last $M$ number of values, but then the number of samples in $E$ is decreased significantly due to dividing the $M$ most recent samples into many separate groups (24 or 168). Therefore, $M$ may need to be as large as 6-24 months, depending on the time interval of the original series. Although complicated, there is nothing precluding this method from being combined with MSP.

Multiple-seasonal probabilistic persistence is not implemented as a standalone forecaster in any work here. However, MSP is provided as an input feature to the ELBA forecaster, and the Bayesian likelihood is built upon the same concept of grouping $M$ number of historical measurements into 168 hour-of-week random variables of model residuals.

## LSTM-EMD Day-Ahead Load Forecast

The renewable energy transition will necessarily change how we plan, operate, and study electricity networks. In their public policy work, researchers in [^t3-4] conclude that the US electric grid can reach a 90% clean case by 2035 without new coal or gas plants and while reducing costs. For regions without substantial hydroelectric or nuclear, this could mean a grid almost entirely balanced by intermittent renewable sources, storage, and demand response. Much of that capacity will be centralized plants with significant economies of scale, however, distributed resources like solar PV and battery storage have additional benefits. These include closely coupling load with generation, resilient backup power [^t3-5], leveraging privately held capital, much-needed elasticity in market demand curves [^t3-6], and a spatial peer effect [^t3-7] where consumers who commonly see distributed energy projects appear to engage more in energy issues.

An important regime of distributed energy is BTM energy because of the direct coupling with load and the presence of a consumer meter and tariffs. Compared to a merchant PV plant or battery system operated by a distribution company, BTM energy optimization has a common formulation that depends strongly on the available energy resources and the tariff structure. A non-linear unit commitment problem must then be solved during the resource planning phase and continually during operation [^t3-8]. A common strategy is to forecast load and, if applicable, renewable generation. Then a mixed-integer linear program is formulated according to the energy resources and tariff and solved to determine the dispatch strategy such as in [^t3-9]. Solar PV forecasting is well investigated and summarized by [^t3-10][^t3-11], as is formulating and solving the optimization problem.

The problem considered by this work is that most research into non-system load forecasting considers only one of the four load sectors: residential, commercial, industrial, or transport. Table 3.2 summarizes a small review of the relevant published works and the data source by load sector. Only two papers span multiple sectors, although [^t3-12] includes 117 different building types in the commercial sector. Usually, there is little analysis of the physical phenomena or statistical properties of the data. And since the publicly available data are usually pre-processed, often few outliers or bad data are present which can drastically skew forecast model training. Authors sometimes indicate these shortcomings and cite a lack of available data. The result is lower confidence that the proposed methods will generalize to new datasets, which is the classic problem of black box ML techniques.

**Table 3.2.** Electric Load Sectors in Forecast Literature

| **Sector** | **Papers** | **Papers** |
| --- | --- | --- |
|  | **Single Site** | **Multiple Sites** |
| Residential | [^t3-13][^t3-14][^t3-15][^t3-16][^t3-17][^t3-18] | [^t3-19][^t3-20][^t3-21][^t3-22][^t3-23] |
| Commercial | [^t3-13][^t3-24][^t3-25] | [^t3-12][^t3-19] |
| Industrial | [^t3-13][^t3-26][^t3-27][^t3-28] | [^t3-19] |
| All Three | [^t3-13] | [^t3-19] |

A need exists to apply a high-accuracy load forecasting technique to several datasets from different load sectors. The technique should be combined into a single methodology along with pre-processing for robustness to outliers and bad data. The methodology must be completely data-driven and should not depend on exogenous features which are not necessarily available. The benchmark forecast models should be NP defined in (3.1), for non-seasonal data or otherwise SP, because each is transparent and simple to characterize. In addition, SARIMA is a decent elevated benchmark because it is fairly effective for univariate time series and can quickly and transparently be trained with auto ARIMA packages in R and Python.

In the literature, electric load forecasts are traditionally studied at the transmission network or substation scale [^t3-29]. Recently residential forecasts are of increased interest for flexibility in smart grids [^t3-15] and microgrids [^t3-30], and for optimization at the consumer level [^t3-31]. Individual load equipment monitoring is recently made more feasible by non-intrusive load disaggregation as in [^t3-32]. EV charging stations are an important area of study because of the expected demand growth and the opportunities around charging and vehicle-to-grid services [^t3-33].

Long-term ($>$3 years) load and renewable generation forecasts allow operators to plan infrastructure upgrades and inform generation investors to estimate revenues through the project lifetime [^t3-34]. Medium-term (0.5–36 months) forecasts give information to forward market participants and to regulators who often require seasonal variations in available generating capacity. Short-term (1–14 days) forecasts inform bidding strategies in the spot markets and aid network operators in managing power flows. Nowcasting (15–60 min) is a relatively new time scale that applies especially to predicting large changes in solar or wind production [^t3-35] and is useful in various operational environments.

Methods to forecast load include physical building modeling, statistical regression models, and ML. Physical modeling tools such as DOE-2 and EnergyPlus describe the physical building processes of heating, cooling, ventilation, and lighting while estimating the remaining electrical load with different techniques. These methods are often the least accurate but don’t require any load time series measurements, so can be used during the building planning phase [^t3-36]. Statistical regression models such as SARIMA and exponential smoothing build upon the linear regression concept, incorporating differencing, a moving average, seasonality, exogenous variable, and non-linearity [^t3-36]. However there is good evidence that statistical regression models are inadequate for highly non-linear, non-Gaussian, and often non-stationary time series [^t3-37]. Machine learning algorithms such as Support Vector Machines [^t3-38], Radial Basis Functions [^t3-39], ANN networks [^t3-18], and LSTM networks are performing well in sequential data processing problems such as load forecasting [^t3-40], public transportation flows [^t3-41], and natural language processing [^t3-42]. LSTM appears particularly promising for small-scale disaggregated residential forecasts [^t3-40], and modifications are being investigated such as sequence-to-sequence structures [^t3-18], ensemble bagging methods [^t3-28], and EMD feature extraction [^t3-43]. These works typically focus on model development and comparison and only test on a small amount of data from one load sector. Therefore the strength of the conclusions is moderate at best. Certain pre-processing approaches can enhance feature recognition using clustering such as in [^t3-44][^t3-45] , achieve dimensionality reduction as with Principal Component Analysis [^t3-45] or otherwise decompose the signal such as EMD, investigated recently in the literature by [^t3-38][^t3-41]. With ML approaches, large training datasets can be especially effective at reducing forecast error [^t3-46] even for relatively simple models [^t3-47].

The novelties of this work are (1) the development of a high-performing and comprehensive load forecasting methodology that is robust to outliers and bad data, and (2) the application of the methodology to load data in each other following sectors: residential, commercial, industrial, and transport. The rest of the paper is organized as follows:

1.  Methodology: Data pre-processing, model training and evaluation, and operational forecasting

2.  Case Studies: Several datasets are studied via the methodology including buildings, an electric vehicle charging station, and transmission networks

3.  Results: The intermediate and final results are evaluated and contextualized

4.  Conclusions: A final summary and evaluation of the methodology are discussed

### Methodology

The proposed methodology in Figure 3.1 builds on and improves several other techniques in the literature. The goal is to predict day-ahead electric load given nothing but a historical load time series. The predictions are exactly at the 24-h horizon, with the same time interval as the historical series. The Hotel 1 dataset (in Table 3.3) was the basis for developing this methodology, which is 3.2 years (after pre-processing) of 15-min interval measurements, with a maximum of 1.76 MW. The other datasets are used to test the ability of the methodology to generalize to other load sectors, including a comparison to power system loads.

**Table 3.3.** Description of Datasets

| **Site** | **Load** | **Koppen** | **Length** | **Interval** | **Peak** | **Autocorr.** | **ADF** |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  |  | **Climate** | **\[y\]** | **\[min\]** | **\[MW\]** | **1 / 7 day** | **Statistic** |
| Residence <sup>2</sup> | Res. | BSk | 16.4 | 60 | 0.007 | 0.70 / 0.63 | $-$17.1 |
| Hotel 1 | Com. | Af | 3.2 | 15 | 1.76 | 0.95 / 0.92 | $-$4.9 |
| Hotel 2 | Com. | BSk | 2.0 | 15 | 0.45 | 0.87 / 0.80 | $-$5.5 |
| Manuf. Plant | Ind. | Dfa | 2.9 | 15 | 13.0 | 0.45 / 0.93 | $-$20.1 |
| EV Charging <sup>3</sup> | Tra. | Cfa | 2.7 | 10 | 0.16 | 0.70 / 0.84 | $-$17.4 |
| Dx Network | Sys. | BSk | 13.8 | 60 | 1.9 | 0.94 / 0.86 | $-$10.5 |
| Tx Network <sup>4</sup> | Sys. | Many | 10.0 | 60 | 59,700 | 0.78 / 0.89 | $-$17.7 |

<sup>1</sup> Residential, Commercial, Industrial, Transport, System. <sup>2</sup> NREL Habitat for Humanity Zero Energy Home, USA. <sup>3</sup> Caltech Adaptive Charging Network, USA. <sup>4</sup> TERNA, Italy.

![A simplified process diagram of the LSTM methodology begins with the input cumulative raw data and ends at the output of predicted load valu](img/blog/thesis/ch3/flow.png)
**Figure 3.1.** A simplified process diagram of the LSTM methodology begins with the input cumulative raw data and ends at the output of predicted load values and error metrics. For a new dataset, all blocks are included and dashed lines are prioritized over solid ones, such that persistence lag and the autocorrelation function (ACF) are only established once. The dashed lines and blocks are omitted after data have been pre-processed and the model has been hyperparameter optimized, such as during an operational forecast.

#### Error Metrics

Error metrics must be carefully chosen for adequate model training, statistical properties, and comparability with other results in the literature. A robust training metric is MSE, which is symmetrical and penalizes larger error magnitudes unless there are many outliers [^t3-48]. For comparison with results in the literature root mean squared error (RMSE) is presented, having similar properties as MSE although with the same units as the endogenous data. Furthermore, in this work RMSE is used to calculate skill score (SS), which is a helpful indicator of performance relative to a benchmark model, such as persistence or SARIMA. The error metrics above are calculated as:

$$
\begin{align}
\mathrm{RMSE} &= \sqrt{\mathrm{MSE}} \tag{3.3} \\
\mathrm{NRMSE} &= \frac{RMSE}{max(Y_{true})} \tag{3.4}
\end{align}
$$

$$
\text{SS (``skill")} = \frac{ RMSE_{forecast} - RMSE_{benchmark} } { RMSE_{perfect} - RMSE_{benchmark} } \times 100\% \tag{3.5}
$$

where and $\mathrm{RMSE_{benchmark}}$ is the $\mathrm{RMSE}$ of the benchmark model, persistence, and $\mathrm{RMSE_{perfect}}$ is zero in all cases presented here.

In this work, the seasonal lag period is either one day or seven days, depending on which yields a lower RMSE on training data. Load data with weekend and holiday concept drift should benefit from choosing a seven-day lag period rather than one day.

#### Data Pre-Processing

Raw data are pre-processed in a modified Box-Jenkins method to assess seasonality, remove outliers to improve model training and discern characteristics of the data useful for interpreting the results. First, the date-time index is made complete (no missing indices and a constant interval) and invalid data such as NaN are replaced with simple NP or SP if possible.

Normality is assessed using the Shapiro-Wilk regression method since it is effective over a wide range of asymmetric distributions [^t3-49]. The entire data set is assessed, as well as the 168-hour-weekday subsets of the data where the first subset is every Monday from 0:00 to 1:00, the second is every Monday from 1:00 to 2:00, and so on. Whereas the whole data set is typically not Gaussian (owing partially to the sinusoidal, diurnal nature of electric load) many of the 168 subsets often are.

Stationarity is typically a large hurdle for autoregression [^t3-50] and neural network forecasts [^t3-51]. Here, it is assessed using the Augmented Dicky-Fuller (ADF) test for the presence of a unit root (such that $\gamma$ is zero) in the following non-linear model:

$$
\Delta y_t = \alpha + \beta t + \gamma y_{t-1} + \delta_1 \Delta y_{t-1} + \delta_2 \Delta y_{t-2} +\ ... \tag{3.6}
$$

where $y_t$ is the value at time $t$ and the coefficients are $\alpha$, $\beta$, $\gamma$, etc. The $\delta$ coefficients of a stationary series should be non-zero, indicating that previous differences ($\Delta y$) have information about the next difference. This is because a stationary series must return to a constant mean, where large positive differences tend to be followed by large negative differences.

Outliers are first labeled based on a z-score greater than three for each of the 168-hour-weekday subsets, calculated as:

$$
z_{i,h} = \frac{|y_{i,h} - \bar{y_h} |}{\sigma_h} \tag{3.7}
$$

where $h$ is the hour of the day (0 to 23), $y_{i,h}$ is the $i$th value at hour $h$, $\bar{y_h}$ is the mean for hour $h$, and $\sigma_h$ is the standard deviation for hour $h$. Since many of the hour-weekday subsets are highly non-Gaussian, k-means clustering is executed with the original $k$ guess as equal to the number of outliers labeled by z-score. In this way values that are geometrically close to z-score outliers are labeled, even if they are less than three standard deviations from the mean. K-means clustering iteratively assigns all points to one of $k$ geometric clusters, calculates the centroid of the points, then redefines clusters based on the centroids, and stops when some criterion is met, such that:

$$
min \left( \sum_{j=1}^{k}\sum_{i=1}^{n}||x_i^{(j)} - c_j||^2 \right) \tag{3.8}
$$

where $k$ is the numbers of clusters, $c_j$ is the centroid of cluster $j$, $n$ is the number of values in cluster $j$, and $x_i^{(j)}$ is the $i$-th value of cluster $j$.

Once labeled, outliers are replaced with an immediate NP or SP value if available. If not (in the case of many series outliers) the SP is taken as the replacement value, where the seasonal lag is either one or seven days. The seasonality of the data set is established using autocorrelation.

Finally, all data are min-max scaled, to not bias the neural network high or low and to not saturate the sigmoid activation function.

#### Feature Engineering

Pearson correlation with the endogenous load is used to quickly separate useful features from those that will unnecessarily slow down training. Electric consumption is known to correlate with exogenous features like temperature and calendar effects [^t3-52], but any meteorological data must be separately obtained in real-time, which may not be possible or economic. Therefore methods that utilize only the endogenous load data should be evaluated first for an operational forecast at the building scale.

This methodology includes calendar information such as day-of-year, day-of-week, and hour-of-day as a triangle-shaped feature. For example, the triangle begins on 1 January with a value of 0.0, peaks on 2 July with a value of 1.0, and ends on 31 December with a value of 0.0. Sinusoid or radial basis function signals could be used instead of triangular signals, but the daily and annual EMD components, or intrinsic mode functions (IMFs), in practice already take a sinusoid shape.

**Empirical Mode Decomposition.**

Deep learning algorithms have a documented ability to learn complex patterns [^t3-53], but these large models can be difficult to train and computationally expensive to run and re-train. For distributed energy projects, multiple forecasts and a linear program solver may need to run on edge computing devices rather than powerful cloud or traditional servers. By using very different mathematical techniques than neural networks signal processing methods can efficiently aid feature recognition. EMD is a fast and adaptive tool giving immediate frequency information on the local characteristics of the signal based on the Hilbert-Huang transform, also for non-linear and non-stationary series [^t3-54][^t3-55]. The result of EMD is a small number of IMFs which algebraically sum to the original signal. For example, in Figure 3.2 a synthetic signal, created by summing a sinusoid and triangle signal, is decomposed into two

![Example of EMD on a synthetic signal (a), which was constructed by summing a sinusoid and triangle signal](img/blog/thesis/ch3/emd-example.png)
**Figure 3.2.** Example of EMD on a synthetic signal (a), which was constructed by summing a sinusoid and triangle signal. Quartic splines are calculated to form the dotted-line envelope in (b). Then first recursive EMD sifting process produces the first IMF in (c), and then afterwards a second in (d). Remaining is the residual in (e). In this example the residual is exactly zero so the decomposition is perfect.

The EMD method interpolates consecutive local maxima of the time series with quartic splines, and consecutive local minima of the time series with quartic splines This creates an envelope in which lay all the points of the time series [^t3-54]. For each sample, the mean of the top and bottom envelopes are calculated. This mean is subtracted from the time series, and the process is repeated recursively until the result matches the criteria of an IMF. This first IMF is subtracted from the original time series and the process repeats, creating numerous IMFs until the last residual has less than two maxima or minima [^t3-54].

#### Long Short-Term Memory Model

Recurrent neural networks such as LSTM add a recursive information path to the neural cell, creating a limited capacity for outputs to be affected by past outputs, which functions as a kind of short-term memory. This can be quite effective for processing sequences of data [^t3-56]. Multiple features are cleanly handled with a second dimension of the input data structure, rather than concatenating along the same axis as the time series, as is the case with ANNs. Also, recurrent networks can inherently process sequences of different lengths. The basic recurrent network structure is shown in Figure 3.3. Some resources show or imply a concatenation procedure where $\mathbf{h}_{t-1}$ and $\mathbf{x}_{(t)}$ enter the fully connected layers, which is unknown to the authors and not implemented in the Tensorflow library. If $\mathbf{h}_{t-1}$ and $\mathbf{x}_{(t)}$ were concatenated there would only be a single weight matrix for the new concatenated vector, rather $\mathbf{h}_{t-1}$ and $\mathbf{x}_{(t)}$ each have a distinct weight matrix and are then summed together along with the bias vector.

![The feature sequence (length ) is input to the LSTM cell chronologically, up to the most recent value at , and can be depicted unrolled (lef](img/blog/thesis/ch3/lstm-rolled-unrolled.png)
**Figure 3.3.** The feature sequence (length $S$) is input to the LSTM cell chronologically, up to the most recent value at $t=0$, and can be depicted unrolled (left) with the same cell multiple times, or rolled-up showing one cell and the recurrent loop. In either case there is only one set of $\mathbf{W}$-weights ($\mathbf{W_{xi}}$, $\mathbf{W_{hi}}$, etc) and $\mathbf{b}$-biases ($\mathbf{b_{i}}$, $\mathbf{b_{f}}$, etc). Between time steps, the LSTM cell passes $\mathbf{c}$ and $\mathbf{h}$ to itself in the next time step.

However, the recurrent neural cell’s internal state is prone to changing quickly after just a few inputs, so the memory function is short-term. Also, the back-propagation error gradients are prone to vanishing or exploding, even with the use of a non-saturating activation function [^t3-48]. The LSTM cell mitigates this problem by adding a forget gate which allows the cell to selectively forget and remember information trying to update the internal state [^t3-57]. This limited memory may be effective for hundreds of samples, but likely not thousands.

In Figure 3.4 [^t3-48] the LSTM cell components and signals are shown. The new candidate for cell state $\mathbf{g_{(t)}}$ is the result of a fully connected neural layer with new input data $\mathbf{x_{(t)}}$ and the last hidden state $\mathbf{h_{(t-1)}}$. The flow of information inside the cell is controlled by gates including the forget gate $\mathbf{f_{(t)}}$, input gate $\mathbf{i_{(t)}}$, and output gate $\mathbf{o_{(t)}}$. The cell output is $\mathbf{y_{(t)}}$ [^t3-48].

![The LSTM cell improves upon the basic recurrent neural network with a series of gates to selectively remember and forget information passing](img/blog/thesis/ch3/lstm-cell.png)
**Figure 3.4.** The LSTM cell improves upon the basic recurrent neural network with a series of gates to selectively remember and forget information passing through. Each fully connected layer, “FC," is internal to the cell, not the layers in Figure 3.3.

This structure allows the cell to selectively maintain information in the cell state $\mathbf{c_{(t)}}$ based on its usefulness in decreasing model loss. In this work only LSTM models of three or four layers are used: an input layer, one or two hidden LSTM layers, and a fully connected output layer. For models in this methodology with two LSTM layers, the layers are sequence-to-sequence connected.

$$
\begin{align}
\mathbf{i}_{(t)} &=\sigma\left(\mathbf{W}_{x i}{ }^{\top} \mathbf{x}_{(t)}+\mathbf{W}_{h i}^{\top} \mathbf{h}_{(t-1)}+\mathbf{b}_{i}\right) \tag{3.9} \\
\mathbf{f}_{(t)} &=\sigma\left(\mathbf{W}_{x f}^{\top} \mathbf{x}_{(t)}+\mathbf{W}_{h f}^{\top} \mathbf{h}_{(t-1)}+\mathbf{b}_{f}\right) \tag{3.10} \\
\mathbf{o}_{(t)} &=\sigma\left(\mathbf{W}_{x o}{ }^{\top} \mathbf{x}_{(t)}+\mathbf{W}_{h o}{ }^{\top} \mathbf{h}_{(t-1)}+\mathbf{b}_{o}\right) \tag{3.11} \\
\mathbf{g}_{(t)} &=\tanh \left(\mathbf{W}_{x g}{ }^{\top} \mathbf{x}_{(t)}+\mathbf{W}_{h g}{ }^{\top} \mathbf{h}_{(t-1)}+\mathbf{b}_{g}\right) \tag{3.12} \\
\mathbf{c}_{(t)} &=\mathbf{f}_{(t)} \otimes \mathbf{c}_{(t-1)}+\mathbf{i}(t) \otimes \mathbf{g}_{(t)} \tag{3.13} \\
\mathbf{y}_{(t)} &=\mathbf{h}_{(t)}=\mathbf{o}_{(t)} \otimes \tanh \left(\mathbf{c}_{(t)}\right) \tag{3.14}
\end{align}
$$

The four weight matrices are each $\mathbf{W}$, where the first subscript denotes the fully connected network input source, $\mathbf{h_{(t-1)}}$ or $\mathbf{x_{(t)}}$, and the second subscript denotes the control signal created: $\mathbf{f_{(t)}}$, $\mathbf{i_{(t)}}$, $\mathbf{g_{(t)}}$, or  $\mathbf{o_{(t)}}$. Each of the four bias vectors is noted by $\mathbf{b}$, where the subscript denotes the control signal created.

An example of the full LSTM prediction model is shown with two features, two hidden layers, and an output ANN layer in Figure 3.5. The feature sequences have a length $S$, beginning at time $t-S$, and ending at time $t=0$ which is the most recent load measurement. The features are processed chronologically by the LSTM layers, and then the single ANN neuron reduces the last hidden state to a single target, or output, at time $t+24$ h. The hidden states have a length of $U$, called the number of "units." As the units increase so do the number of weights and biases, however for each hidden layer there is still only one set of $\mathbf{W}$-weights and (e.g. $\mathbf{W_{xi}}$, $\mathbf{W_{hi}}$) and one set of $\mathbf{b}$-biases (e.g. $\mathbf{b_{i}}$, $\mathbf{b_{f}}$). This is different from ANN networks where each neuron has its own $\mathbf{W}$ and $\mathbf{b}$ separate from other neurons. There is some ambiguity on this point in the literature.

![In models with multiple hidden LSTM layers, the LSTM cell is connected to a second LSTM cell, and finally a ANN output layer resulting in a ](img/blog/thesis/ch3/lstm-model.png)
**Figure 3.5.** In models with multiple hidden LSTM layers, the LSTM cell is connected to a second LSTM cell, and finally a ANN output layer resulting in a single predicted target at $t+24$ h and features as shown. Multiple features are input to the same first hidden layer. The first LSTM layer has a set of weights $\mathbf{W_1}$ and $\mathbf{b_1}$, whereas the second LSTM layer has different weights, $\mathbf{W_2}$ and $\mathbf{b_2}$. The LSTM cell output, $\mathbf{y}$=$\mathbf{h}$ has the length $U$. The feature vectors and LSTM cells are tilted 90$^{\circ}$ clockwise for compactness.

Training is performed with the Adam variable learning rate optimizer for its efficiency and stability regarding non-stationary data [^t3-58], MSE for model loss, and a maximum batch size of 32. Training continues until the validation subset loss has not decreased in 100 epochs, a value which was experimentally found to be substantially high that the Adam optimizer finds a minimum without substantial overfitting.

#### Hyperparameter Tuning

The weights and biases of a ML model are set by the optimizer during training. Hyperparameters, instead, are the larger dimensions or characteristics of the model like the number of layers and size of the hidden state. The interactions between hyperparameters are poorly understood, so often a grid or randomized search is used to find the most optimal configuration. But as models become deeper and datasets larger the limitations of randomized search are quickly reached as it is computationally very expensive. The authors in [^t3-59] have developed Hyperband, an efficient hyperparameter tuning algorithm based on successive halving of the number of models in the search space, always preserving the best-performing half. Hyperband converges faster than Bayesian optimization on certain deep learning tasks, which in turn converges faster than randomized search [^t3-59].

The hyperparameter search space in the methodology includes the number of layers, equal to 3 or 4; dropout factors of 0, 10%, and 20%; one or two hidden layers; and LSTM units ranging from 24 to 1024. Dropout regularization helps prevent neural networks from overfitting, memorizing training data rather than learning the underlying patterns, by randomly setting to zero a chosen percentage of neurons during each training step to inject some noise and thereby mitigate redundant (co-adapted) learning among layers [^t3-48]. Units refer to the dimension of the LSTM cell state $\mathbf{c}$, as well as the output $\mathbf{y}$ and hidden state $\mathbf{h}$ which are the same signal.

#### Computational Burden Estimation

One feature of the methodology is to reduce the computational burden common to very large and deep models. Since the time and power required to train a model varies by hardware and software, the total number of model weights is a helpful proxy. Given that $\mathbf{x_{(t)}}$ must be a vector with a length equal to the number of features $f$, and $\mathbf{h_{(t)}}$ must be a vector with length equal to the number of units $u$. Then we can deduce that the all the $\mathbf{W_x}$ matrices ($\mathbf{W}_{x,i}$,.. etc) must have a shape $[u \times f]$, all the $\mathbf{W_h}$ matrices ($\mathbf{W}_{h,i}$,.. etc) must have a shape $[u \times u]$, and all the bias vectors $\mathbf{b}$ ($\mathbf{b_i}$,.. etc) must have a shape $[u \times 1]$. Therefore the simplified expression for the number of parameters (weights and biases) in the first hidden layer, $p_{H1}$, must be:

$$
p_{H1} = 4u(u+f+1) \tag{3.15}
$$

However, the next hidden layer has a different input vector, because that layer takes the hidden state $\mathbf{h}$ as an input. Therefore $u$ replaces $f$ and the number of parameters in any second hidden LSTM layer, $p_{H2}$, must be:

$$
p_{H2} = 4u(2u+1) \tag{3.16}
$$

Finally the last hidden layer’s hidden state is fully connected to a dense output layer to produce a single forecasted value. The number of output layer parameters, $p_O$, is equal to the length of the hidden state plus one bias value:

$$
p_{O} = u+1 \tag{3.17}
$$

### Case Studies

The proposed methodology is applied to several different datasets, summarized in Table 3.3. All measurements are real power averaged over an interval of 10, 15, or 60 min. Most of the datasets have between 100,000 and 150,000 samples except for Hotel 2 which only has 70,000. The Residence, Transmission Network, and EV Charging Station datasets are available online at the links provided in the Data Availability Statement at the end of this work. Autocorrelation is calculated to guide the selection of the best persistence lag value, either 1 or 7 days.

An example of the cleaned load data is shown for Hotel 1 in Figure 3.6, downsampled to a daily average for viewing. A strong seasonality and slightly decreasing trend can be seen, suggesting non-stationarity. Most of the datasets show modest weekly and annual seasonality, whereas the Residence exhibits a strong trend over time.

![Hotel 1 load cleaned of outliers and resampled (for viewing) with a daily average, a strong seasonality and slight decreasing trend can be s](img/blog/thesis/ch3/hyatt-data-1day-avg.png)
**Figure 3.6.** Hotel 1 load cleaned of outliers and resampled (for viewing) with a daily average, a strong seasonality and slight decreasing trend can be seen.

The methodology was developed on the Hotel 1 data, whereas Hotel 2 is intended as a test dataset from the same load sector. This informs how well the model generalizes within the same load sector. The Residence dataset is important because it is publicly available for other researchers to compare against. Single residences often have a very high degree of load disaggregation and the consumption patterns are driven by less predictable human behavior, indeed the seven-day autocorrelation is 0.63, the second lowest among those in Table 3.3. The Manufacturing Plant dataset is interesting because the weekend behavior is very different from weekdays, based on an autocorrelation that is much higher for a seven-day lag than one day. This concept drift will likely also occur on holidays and can affect the forecast performance greatly. The EV Charging Station represents the most disaggregated load. While there are 54 charging points, typically less than ten EVs are charging at any given time. However is not necessarily the least predictable, considering a seven-day autocorrelation of 0.84 and good stationarity. The focus of this work is on building-scale load, but the Distribution Network and Transmission Network (distinct, unrelated datasets) are included for comparison of spatial aggregation and due to the well-studied nature of transmission network load.

The methodology is implemented with Keras and Tensorflow 2.6.0 on Google Colaboratory virtual machines with 2 GB of GPU RAM and 16 GB of CPU RAM. Keras and Tensorflow are the chosen libraries due to the high level of customization, good documentation, and good integration with Colaboratory [^t3-60].

### Results

Since raw measurements were obtained for the first four datasets, pre-processing is an important part of the methodology that is obscured by the final error metric. Therefore these intermediate results are discussed first.

#### Data Pre-Processing

Even when limiting subset size to 5000, Shapiro-Wilk $p$-values on subsets of the different load datasets are rarely above an $\alpha$ of 0.05. The most Gaussian dataset is Hotel 1, seen in Figure 3.7 to still exhibit some leftward skew. However, z-score is still a reasonable method to select outliers because it is calculated based on the standard deviation of measurements at the same hour of each day. For these subsets, $p$-values range from 0 to 0.3, with most between 0.1 and 0.2. For all Hotel 1 values in the 09:00 to 10:00 period, the $p$-value is 0.118, and across the datasets, the probability distributions of values from the same hour of the day are much more Gaussian than the entire dataset.

![Hotel 1 data are almost normally distributed but with some leftward skew](img/blog/thesis/ch3/histogram-qq-small.png)
**Figure 3.7.** Hotel 1 data are almost normally distributed but with some leftward skew. The Quantile-Quantile or Q-Q plot (right) shows which measurement quantile matches or deviates from the theoretical quantile. In this case, the Q-Q plot shows deviation from normality in the left and right tails, and also in the second-from-left quartile.

Stationarity is mostly true for the datasets based on the ADF statistic being well below the 1% threshold statistic, and the $p$-value below an $\alpha$ of 0.05. The Hotel 2 and Distribution Network had a slight trend over time, whereas the Residence has a strong upward trend.

Outlier detection often found null-value measurements, statistical outliers, and segments of data that should be imputed or excluded from the forecast for strategic reasons. In Figure 3.8 two outlier measurements are labeled on 12 December of the Hotel 1 dataset. The first is labeled by z-score because the measurement is outside of three standard deviations from the mean of the hour-weekday subset of Monday 1:00–2:00. The second is labeled by k-means clustering as being geometrically closer to the outlier than the centroid of the nearby points.

![Z–score labels statistical outliers, for instance (1) is more than three standard deviations from the mean of all measurements from 1:00–1:4](img/blog/thesis/ch3/outlier.png)
**Figure 3.8.** Z–score labels statistical outliers, for instance (1) is more than three standard deviations from the mean of all measurements from 1:00–1:45 on Sundays. Then k-means clustering labels geometrically close points, such as (2). The two outlier measurements are replaced with the corresponding values in Replacement Data, which come from 7-day persistence according to Table 3.3. Only the two data points are replaced (the Replacement Data curve is shown for reference).

For example, with the Hotel 1 dataset, the z-score and k-means combined method labeled 8 months of low load-magnitude which had very little daily seasonality, likely due to low occupancy and limited heating and cooling during COVID-19 health restrictions. A period of bad measurements were identified which seemed to occur every day at sunrise, possibly a metering error when a solar photovoltaic installation was completed. This resulted in decreasing the dataset by 26%. Additionally, 0.3% (492 measurements) of the data were identified as statistical outliers.

The EMD algorithm produced between 10 and 12 IMFs per dataset, which correlated with the endogenous load between 0.05 (often IMF9 and IMF10) and 0.7 (IMF2 or IMF4). Those with correlation coefficients above 0.35 were added as features, a threshold established after the Hyberband tuning algorithm was consistently selecting those

A good example of the resultant IMFs is in Figure 3.9 from Hotel 1. The last two 5 represent daily and intra-daily periodicity. IMFs 3 and 4 have Pearson correlations of 0.50 and 0.73 concerning the original load data. The statistical properties of the

![EMD performed on the Hotel 1 load which produced 11 IMFs](img/blog/thesis/ch3/load-emd-small.png)
**Figure 3.9.** EMD performed on the Hotel 1 load which produced 11 IMFs. This image should be viewed in color for convenience.

![LSTM-EMD forecast model is qualitatively shown to capture some of the non-linearity and high variance, in this case during midday for the Ho](img/blog/thesis/ch3/predictions-emd-small.png)
**Figure 3.10.** LSTM-EMD forecast model is qualitatively shown to capture some of the non-linearity and high variance, in this case during midday for the Hotel 1 data. The high midday variance in midday measurements and therefore forecast errors is likely due to the hotel operations which are disaggregated (large cooling compressors and fans) and time-ambivalent occupant behavior (compared to morning and evening which are likely more fixed by staff schedules).

#### Forecast

An example period of predicted and measured data is shown in Figure 3.10 from Hotel 1. For each dataset, the hyperparameter-tuned model is presented in Table 3.4 with its hyperparameters, number of weights, and test set error (always the last 10% of the data set). Cases ending in “b" show the improvement over Cases ending in “a" when IMFs are included. The number of weights approximates the complexity and size of the model. The benchmark models persistence and SARIMA are compared via skill score. SARIMA is trained using the Python `pmdarima` package which automatically performs a small grid search on the training data. Although cases 5 and 6 in Table 3.4 might appear to be somehow mixed, they are indeed separate case studies that have no impact on each other. Each is included in this paper because the datasets are very long compared to the other case studies except the Residence, and an expected result is that the LSTM model will better learn patterns if there is more data. This does not seem to be exclusively the case. Note that the Manufacturing Plant and Distribution Network have similarly high autocorrelation values (0.93 and 0.94 respectively, Table 3.3) but even with more than three times the data the LSTM-EMD skill (relative to SARIMA) is substantially lower for the Distribution Network than the Manufacturing Plant. Since the opposite is true of the LSTM-EMD skill relative to persistence, a possible explanation is that the Distribution data is less stationary based on the ADF statistic in Table 3.3.

**Table 3.4.** LSTM-EMD results summary including RMSE and SS (which is always relative to a benchmark of persistence or SARIMA, in parentheses)

| **Case** | **Site** | **LSTM Model** |  |  |  |  | **Test Error** |  |  |  |  |  |  |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
|  |  | *Hyperparameters* |  |  |  | *Weights* | *LSTM* |  |  | *SARIMA* |  | *SP* |  |
|  |  | IMFs | Units | Dropout | Layers | $[\times 10^6]$ | RMSE \[kW\] | SS (SP) | SS (SARIMA) | RMSE \[kW\] | SS (SP) | RMSE \[kW\] |  |
| 1a | Resid. | – | 1024 | 0.1 | 3 | 4.215 | 0.71 | 2.74% | -1.43% | 0.70 | 4.11% | 0.73 |  |
| 1b |  | 1,2,3 | 256 | 0 | 3 | 0.28 | 0.63 | **13.7%** | 10.0% | 0.70 | 4.11% | 0.73 |  |
| 2a | Hotel 1 | – | 256 | 0 | 4 | 0.793 | 62.41 | 14.6% | -10.5% | 56.5 | 22.7% | 73.05 |  |
| 2b |  | 3,4,5 | 256 | 0 | 3 | 0.271 | 60.05 | 17.8% | -6.28% | 56.5 | **22.7%** | 73.05 |  |
| 3a | Hotel 2 | – | 128 | 0 | 3 | 0.068 | 25.27 | 25.5% | -3.57% | 24.4 | 28.0% | 33.9 |  |
| 3b |  | 3,4,5 | 512 | 0 | 4 | 3.165 | 24.34 | **28.2%** | 0.25% | 24.4 | 28.0% | 33.9 |  |
| 4a | Manuf. | – | 96 | 0 | 4 | 0.113 | 598.7 | -0.60% | 64.7% | 1697 | -185% | 595.1 |  |
| 4b |  | 3,4,5 | 96 | 0 | 4 | 0.114 | 451.1 | **24.2%** | 73.4% | 1697 | -185% | 595.1 |  |
| 5a | Dx Net. | – | 128 | 0.1 | 4 | 0.2 | 51.01 | 12.3% | 12.2% | 58.1 | 0.14% | 58.18 |  |
| 5b |  | 3,4,5 | 96 | 0.1 | 3 | 0.04 | 39.4 | **32.3%** | 32.2% | 58.1 | 0.14% | 58.18 |  |
| 6a | Tx Net. | – | 512 | 0.1 | 4 | 3.159 | 1952 | 45.7% | 53.9% | 4236 | -17.9% | 3594 |  |
| 6b |  | 3,4,5 | 512 | 0.1 | 4 | 3.165 | 1580 | **56.0%** | 62.7% | 4236 | -17.9% | 3594 |  |
| 7a | EV Chg. | – | 96 | 0 | 4 | 0.0039 | 11.23 | 53.7% | 42.7% | 19.6 | 19.2% | 24.27 |  |
| 7b |  | 3,4,5,6 | 512 | 0.1 | 3 | 1.067 | 8.93 | **63.2%** | 54.4% | 19.6 | 19.2% | 24.27 |  |

LSTM training was typically stable, with model loss (usually MSE) decreasing monotonically except for occasional explosions in the gradient followed by a return to a similar loss magnitude. Validation subset loss was similar to test subset loss for the transmission systems, but for the single buildings often would drop quickly to a plateau, occasionally experiencing an exploding gradient and then returning to the plateau.

Of the four models with over a million weights, three benefited from dropout presumably to avoid some overfitting. An advantage of Hyperband is that it is more resource efficient so more values of hyperparameters can be tested. One best model utilized the maximum number of 1024 units but none of the solutions had the lower values of 24 or 48 units.

Based on these results, a minimum threshold of 0.9 is suggested for data with good autocorrelation. For those datasets, the SP $\mathrm{RMSE}$ normalized by peak load is 4.1%, 4.6%, and 3.1% for the Hotel 1, Manufacturing Plant, and Distribution Networks, respectively. An expected and positive result is that the respective skill score for each of those three datasets was 18%, 24%, and 32%, so the highest skill score is associated with the lowest SP $\mathrm{RMSE}$. This is to say that the most predictable dataset according to persistence was also the dataset where the LSTM-EMD model was able to make the most improvement over SP. A possible explanation is that spatial load aggregation benefits the Distribution network the most, in terms of prediction capability. The Manufacturing Plant is physically large enough to have good load aggregation, but as the building is a manufacturing production line many of the individual machines will be temporally aligned.

Skill score in Table 3.4 is generally favorable for the models with IMF features, ranging from 18% (Hotel 1) to 63% (Transmission Network) for SP and $-$6.3% (Hotel 1) to 73% (Manufacturing Plant) for SARIMA. SARIMA outperforms or reaches parity with LSTM-EMD on both hotel datasets, which is an important finding considering that the hotels are of roughly similar size and operation. A hypothesis is that the hotels are the two most consistent datasets causing SARIMA to perform better with respect to LSTM-EMD. Each hotel has a fairly high autocorrelation value of 0.95 and 0.87 for one-day seasonality. The two hotels are also nearly Gaussian distributions. Although both also have the two highest ADF statistics of $-$5.5 and $-$4.9, all the datasets are below the 1% critical value of $-$3.4. This is a very positive finding but is difficult to compare against other works in the literature where the error metrics, forecast period, models, data, and benchmarks are all somewhat different. Also notable is that skill score always increases with the addition of IMF as features, from +3% to +25%. However, model complexity (estimated as the number of weights) remained constant or increased in five of seven datasets, so the feature extraction may not greatly reduce the computational burden. This isn’t necessarily surprising since test set RMSE wasn’t held constant. In only one case was there a negative skill score, the Manufacturing Plant without EMD only did as well as $-$0.6%. Since EMD is formally part of the methodology this result merely indicates that even modern ML techniques don’t always beat a single parameter persistence model when the lag, or seasonal period $M$, is well-chosen.

### Conclusions

In this work an LSTM EMD day ahead load forecast methodology is tested on seven diverse datasets from six different load sectors. The forecasted test set RMSE is lower than the benchmark models in six out of seven case studies, ranging from $-$6.3% to 73% improvement over the benchmarks. The two hotel data sets have the worst LSTM-EMD performance relative to the SARIMA benchmark, which could be due to each time series having higher autocorrelation values at their first seasonality lag (one day) and being close to normally distributed, relatively favoring SARIMA given the quantity of data. None of the datasets meet the $p=0.05$ threshold for normality using the Shapiro-Wilk test, though all have an ADF test statistic below the 1% critical value of $-$3.4. Autocorrelation values range from 0.45 to 0.94, for lag values of one and seven days. Confidence in the forecast results is high given that separate validation and test sets were used, dropout is included to help prevent overfitting, and model loss during training generally decreased monotonically. In some exceptions, the error gradient temporarily exploded, especially on datasets with higher time resolution. The LSTM cell is intended to mitigate this problem, but not eliminate it. Adding IMFs as features convincingly increases skill score, which is a very positive finding. Future work should include many building samples for each load sector, consider deeper and more complex model structures, and include online learning to adapt to concept drift.

## ELBA Forecaster: EMD-LSTM with Bayesian inference and Attention

The LSTM forecaster in the [LSTM-EMD Day-Ahead Load Forecast](#thesis-3-making-better-forecasts-elba/lstm-emd-day-ahead-load-forecast) section was tested Politecnico di Milano MG2Lab microgrid resulting in [^t3-61]. The results were encouraging, and also some deficiencies were noticed. The forecaster tended to consistently underestimate peaks, and by adding a bias term into the final forecast value the final cost of energy was reduced substantially. In addition the method was inherently deterministic, not giving any information about uncertainty. At the time the MG2Lab EMS was also deterministic, but with plans to move in the direction of a stochastic MILP optimizer. Furthermore the corporate partner in this research, muGrid Analytics, has an operational need for understanding and minimizing risk in its EMS. And lastly an ensemble approach is desired, given success in the literature and forecasting competitions such as the recent M5 [^t3-62]. For these reasons an improved version of the forecaster was developed after a new phase of literature review and experimentation with different approaches.

### Improvements Over LSTM-EMD

#### Attention

The problem of underestimating peaks is essentially a problem of the forecast algorithm, training of the model, or both. The LSTM algorithm was specifically chosen due to its ability to selectively remember recent patterns on the order of approximately 100 measurements. With 15-minutely data (96 measurements per day) the LSTM was believed to have the capability to see a recent peak and adjust accordingly. This “forgetting" problem isn’t uncommon in the literature, and attention is the aptly named mechanism chosen to correct it.

One of the core elements of many of this decade’s successful ML models is attention, made famous in 2017 by [^t3-63] and later by the success of GPT (see Section 4.1 and Figure 1 of the foundational OpenAI paper [^t3-64]). Attention is a mechanism that allows the model to focus on the most relevant parts of the input sequence when making predictions. In the context of time series forecasting, this means that the model can selectively attend to specific historical data points that are most informative for predicting future values. This is particularly useful for load forecasting, where certain events or patterns in the past may have a greater impact on future load than others. By weighting the importance of different input features, attention helps the model to capture long-range dependencies and improve forecast accuracy, especially during peak periods or when dealing with non-linear and non-stationary data. An load forecaster utilizing an encoder-decoder LSTM with attention was developed and tested successfully by colleagues in [^t3-65], with less underestimation of peaks. Integrating attention in the sequence-to-sequence LSTM-EMD of the [LSTM-EMD Day-Ahead Load Forecast](#thesis-3-making-better-forecasts-elba/lstm-emd-day-ahead-load-forecast) section proved fruitful.

#### Bayesian Inference

Bayesian and frequentist approaches are fundamentally different approaches to statistics, and ML by extension (Interestingly, a recent and leading model for human cognition called Predicting Coding can be modelled quantitatively as a Bayesian inference. Many biomimicry ML algorithms are only loosely based on biology, but as LLMs and generative AI become more powerful, the similarities between humans and machines may become less coincidental.). Frequentist methods and tools view probability as the long-run frequency of an event, while those based on Bayes theorem attempt to measure degree of belief in an observation. This leads to different approaches in inference: frequentist tools rely on p-values and confidence intervals, while Bayesian tools use posterior distributions and credible intervals. Bayesian inference offer advantages such as incorporating prior knowledge, quantifying uncertainty more naturally, not requiring normally distributed probabilities, and leading directly to a powerful ensemble forecasting approach. However Bayesian methods are sometimes seen as less objective and are generally more computationally expensive than frequentist and especially parametric approaches.

In qualitative terms, a Bayesian inference is the union of the uncertainty about a prior belief and the uncertainty about a new observation or observations. In a simple example in Figure 3.11, a car’s position may need to be estimated to an unusually high accuracy for autonomous driving.

![Bayesian Inference: The Mathematical Union of a Prior Belief and the Likelihood of a New Observation](img/blog/thesis/ch3/bayes-inference.png)
**Figure 3.11.** Bayesian Inference: The Mathematical Union of a Prior Belief ($\hat x_k$) and the Likelihood of a New Observation ($y_k$)

First we require the prior belief $P(x)$ or best guess about the car’s position, with uncertainty, which could be the last known velocity multiplied by the time elapsed since that measurement. Next, we require a the likelihood of the new observation or forecast $P(y;x)$, with uncertainty, which could be a GPS measurement. The scalar Bayesian optimal estimation is the expected value of the multiplication of the two PDFs $P(x)$ and $P(y;x)$. This is correct mathematically, but to properly calculate the probability of the posterior $P(x;y)$, $P(x)P(y;x)$ must be divided by the evidence, a scalar value, which is the ratio of the *marginal* likelihood $P(y)$ to the prior $P(x)$. The full equation for Bayes Theorem is described in (3.18). The example as described is a specific interpretation of Bayes called the Kalman filter.

$$
P(x;y) = \frac{P(y;x)P(x)}{P(y)} \tag{3.18}
$$

Where:

- $P(x;y)$ is the posterior random variable: the probability of the hypothesis $x$ given the evidence $y$.

- $P(y;x)$ is the likelihood: the probability of observing evidence $y$ given that hypothesis $x$ is true.

- $P(x)$ is the prior probability: the initial probability of hypothesis $x$ before observing any evidence.

- $P(y)$ is the marginal likelihood (or evidence): the total probability of observing the evidence $y$.

In the context of load forecasting, Bayes theorem is not a straight forward application. Figure 3.12 may be helpful for the next few paragraphs, note that it is analogous to Figure 3.11 only with non-normal distributions. The probability of the prior $x$ being true ($P(x)$) can be the random variable created by grouping all past measurements by hour of day, or hour of week, as described in the [Probabilistic Persistence](#thesis-3-making-better-forecasts-elba/probabilistic-persistence) section. While not following deductively from any physical constraints, this is simply saying that the load value at a given hour of the week (e.g. Monday 12:00) should likely be similar in magnitude to all the previous measurements for that hour of the week, *if* the time series is stationary. This would clearly not work, for example, with a linearly or exponentially increasing time series because the mean would constantly be increasing, as new values are ever larger than previous ones.

![Bayesian Optimal Load PDF: The True Load Estimated From the Prior (PDF of All Historical Loads for Monday 7:00) and the Forecast (PDF of the](img/blog/thesis/ch3/bayes-inference2.png)
**Figure 3.12.** Bayesian Optimal Load PDF: The True Load Estimated From the Prior (PDF of All Historical Loads for Monday 7:00) and the Forecast (PDF of the ELBA for Monday 7:00)

In Figure 3.13 all the measurements of an industrial plant load (see the [Peak Load Forecasting](#thesis-3-making-better-forecasts-elba/peak-load-forecasting) section) are shown as the hour-of-week-grouped confidence intervals (p25-75 and p5-95), median (p50), and mean. Note these are the parametric representations of the true 168 probability distributions, one for each hour, which are difficult to fit on one plot using the typical bar-and-whisker representation.

![Confidence Intervals and Central Tendencies of 168 Bayesian Priors (One for Each Hour of Week) For an Industrial Plant Load (Beginning Monda](img/blog/thesis/ch3/priors.png)
**Figure 3.13.** Confidence Intervals and Central Tendencies of 168 Bayesian Priors (One for Each Hour of Week) For an Industrial Plant Load (Beginning Monday 0:00)

The probability that the new evidence $y$ is true ($P(y)$) can be the error distribution of a stochastic load forecaster. There could be one single error distribution, but given enough test data to measure errors we prefer to group the data by hour of day or week similar to the prior. Having the prior and evidence we can calculate the likelihood $P(y;x)$, the probability of the evidence given the prior. The Bayes inference calculation is then simply following (3.18).

Multiple new forecasts can be incorporated in this method. In Bayes terminology, this is referred to updating a prior belief with multiple new pieces of evidence. This can be done by recursive repetition of (3.18), as is the case with the Kalman filter.

While this interpretation of Bayes Theorem is similar to a Kalman filter, researching the forecasting literature suggested that the interpretation of the prior as the hour-of-week-grouped historical measurements is completely novel. So to not confuse with existing Kalman filter methods this text and the name of the forecaster reference Bayes Theorem directly.

**Table 3.5.** Forecast Performance Comparison of LSTM, ELBA With Single Likelihood, and ELBA Ensemble With Multiple Seasonality Persistence

| **Model** | **NMAE (%)** | **Overall Skill (%)** | **Positive Daily Skill (%)** |
| --- | --- | --- | --- |
| Persist 7d | 10.8 |  |  |
| LSTM-EMD | 7.6 | 29.6 | 55.5 |
| ELBA | 6.4 | 40.7 | 82.0 |
| Ensemble ELBA | 6.5 | 40.6 | 96.0 |

The preliminary results have shown to be quite good. Table 3.5 shows the NMAE, skills, and percentage of daily skills which are positive for several models: persistence (7 day), the LSTM-EMD forecaster from the [LSTM-EMD Day-Ahead Load Forecast](#thesis-3-making-better-forecasts-elba/lstm-emd-day-ahead-load-forecast) section, the same LSTM-EMD model but with a single Bayesian inference, and an ensemble Bayesian inference consisting of the same LSTM-EMD model the MSP. The models are trained on the JPL EV Charging Station data from the [LSTM-EMD Day-Ahead Load Forecast](#thesis-3-making-better-forecasts-elba/lstm-emd-day-ahead-load-forecast) section, and the LSTM-EMD model parameters are 24 units in the first layer, 96 units in the second, dropout of 0.1, length of input sequence 48, and features were historical load, multiple seasonality persistence, IMF4, and IMF5.

![Flowchart](img/blog/thesis/ch3/diagram-1.png)
**Figure 3.14.** Flowchart of the ELBA Forecaster During a Single Forward Pass Prediction

In Figure 3.14 the final input-to-output flowchart is shown for a single forward pass prediction. This means that a single sequence of N time steps are input to the model, and the output is the next 24 hours of probabilistic loads.

#### Custom Loss Function

Building off the findings in the [Value of Forecasting](#thesis-2-decision-maker/value-of-forecasting) section an approach of weighting the MSE differently in different time steps emerged as promising. Simply put, as-is Adam optimizer works to minimize the model residuals equally (a) at night when load is low or zero and prices are typically much lower, (b) during peak load moments whenever they occur, causing a large energy and possibly demand cost, and (c) during peak price moments which depend on the cost function but often occur in late afternoon or early evening.

Therefore two custom loss functions were developed. All features, historical load and prices, are min-max scaled before training on neural networks. The first loss function weights MSE proportional to the historical average load for that hour-of-week. Monday 0:00-0:59 has one average value for all historical Monday H0 loads, Monday 1:00-1:59 has another average value for all historical Monday H1 loads, etc. The second loss function weights MSE proportional to the *buy* price from the grid (experimentally determined to be more important) with the same hour-of-week method as historical load.

Both were tested in simulation, with the MSE weighted by historical load being much more effective than prices, typically reducing the test set MAE by 10-20% depending on the case study.

#### Training and Hyper Parameter Tuning

A last improvement is both practical and important for building effective forecasters: efficiency searching a large hyperparameter space while limiting overfitting. Previous works like [^t3-66] used the Hyperband hyperparameter tuning algorithm and relied on dropout regularization and a separate, final test data set to limit overfitting. Hyperband was used in place of cross-validation with the rationale that it isn’t strictly time deterministic: for all but the last validation, each model is being trained on *some* data from the future respect to the validation period. However the `tensorflow` API for hyperband, Keras Tuner, has proved difficult to maintain from a python dependency perspective and was eventually left out of the workflow.

In [^t3-67] it’s argued that lookaheads are discouraged but not theoretically forbidden. Considering that during cross-validation the goal is to to compare different models which are all benefiting the same small amount from the lookahead, good experimental results might warrant the small theoretical transgression. This is indeed the case, and in fact other well cited works such as [^t3-68] come to the same conclusion by using cross-correlation in hyperparameter selection.

Hyperband, using its competition-style bracket algorithm, significantly sped up the hyperparameter search compared to grid or random search. A new method was required. Noting the two-stage pruning approach in [^t3-68], a simple but effective search method is as follows. First, quickly search all the hyperparameter sets using early stopping and a low patience value of 1 epoch. Second, slowly search only the top 1% of models from stage 1 by using early stopping a moderate patience value of 20 epochs. A flowchart for the full two-stage search algorithm is depicted in Figure 3.15.

This search method was able to complete a search space of over 13,000 hyperparameter sets, using over five years of 15-minutely data, training the sequence-to-sequence LSTM from the [LSTM-EMD Day-Ahead Load Forecast](#thesis-3-making-better-forecasts-elba/lstm-emd-day-ahead-load-forecast) section with up to 2000 units per layer, in 24 to 36 hours on the same Intel i9 CPU with GTX-3060Ti 16 GB GPU used in [^t3-66]. This is roughly comparable with the performance of hyperband and with no detectable loss in model performance.

![Flowchart](img/blog/thesis/ch3/diagram-2.png)
**Figure 3.15.** The Full Hyperparameter Search Algorithm Including Two-Stage Patient Cross-Validation

## Peak Load Forecasting

As the world faces the growing challenges of climate change and its far-reaching impacts, the importance of load forecasting has become more pronounced [^t3-69],[^t3-70]. The increasing frequency of extreme weather events has left nations in a vulnerable state, where the interplay between global warming and rising energy demands intensifies the situation. Variations in temperature lead to greater dependence on residential cooling and heating systems, while the expansion of global industries and population growth further drive up energy consumption [^t3-71].

Renewable energy’s variability complicates load forecasting. Accurate peak demand prediction enables efficient resource allocation, minimizes outages, and optimizes energy distribution. Peak load forecasting is critical for ensuring the reliability, efficiency, and economic operation of power systems. Accurate predictions of when the peak will occur and how big the peak will be enable optimizing generation scheduling, reducing reserve margins, avoiding penalties under peak pricing schemes, and preventing grid overload. In particular, short-term peak load and peak hour forecasts are essential for demand response programs, real-time energy management, and the integration of distributed energy resources.

In scientific literature, load forecast has been tackled since years, and in the last decade the number of papers covering this issue is gradually increasing. Load forecasting methods are generally categorized based on their time horizon and different acronyms could be employed for short [^t3-72], medium [^t3-12] and other time scales [^t3-73] as detailed in Table 3.6.

**Table 3.6.** Load forecast time horizon definition

| **Acronym** | **Load Forecast** | **Time Horizon Description** |
| --- | --- | --- |
| – | Nowcast | 0 to 60 minutes |
| VSTLF | Very Short-Term | 60 minutes to one day |
| STLF | Short-Term | one day to a few weeks |
| MTLF | Medium-Term | few weeks to several months |
| LTLF | Long-Term | several months or more |

Relevant papers in the literature, where diverse methodologies and applications that address the peak load forecast are reported in Table 3.7.

Here, [^t3-74] proposed a novel approach combining dynamic time warping (DTW) with a gated recurrent neural network (GRU) to improve daily peak load forecasting accuracy by capturing both trend and local variations in load curves. Meanwhile, [^t3-75] conducted a comprehensive comparative study between traditional, ML, and hybrid models for national-scale peak load forecasting in Korea, demonstrating that ANN-based models and hybrid SARIMAX-ANN models outperform traditional time series models. The authors in [^t3-76] developed a ML based peak load forecasting method for small industrial facilities, they addressed the challenges posed by highly irregular and nonstationary load data. Furthermore, a modified isolation forest approach was applied to compensate for prediction uncertainties, substantially improving forecasting accuracy even in the absence of rich feature data.

Zhu et al [^t3-77] conducted a comparative study of deep learning methods for super-short-term EV charging load forecasting using minute-level real-world data from a Shenzhen EV charging station. Their findings emphasized that ANN models significantly outperform traditional artificial neural networks by capturing the highly volatile and stochastic nature of EV charging loads. Similarly, [^t3-78] explored short-term load forecasting for EV charging stations using various deep learning models, identifying the GRU architecture as the most accurate for hourly data. Both studies highlight the necessity of deep learning approaches in handling the challenges presented by electric load forecasting, such as high variability.

More recently, [^t3-79] explored DL techniques, using a deep recurrent neural network with ANN units for optimal load dispatch in a microgrid community.

Decision-support systems have also been employed, with [^t3-80] developing an intelligent home energy management system for DR. Optimization techniques, such as linear programming, were used by [^t3-81] to optimize grid-connected PV-battery storage systems. Further advancements in ANN were showcased by [^t3-82], who introduced an adaptive combination of forecasts. Finally, [^t3-83] applied ANN models for regional load forecasting in Taiwan, demonstrating the broader applicability of these methods. Electrical load forecasting uses traditional statistical models (ARIMA, regression, Kalman filtering) or AI-based models (ANN, RL, DL) [^t3-84]. Data-driven methods, particularly DL [^t3-85], are now dominant due to increased data availability [^t3-86][^t3-87]. Peak forecasting uses time-series (Holt-Winters, SARIMAX) for simplicity, or ML (ANN, NARX) for complex data [^t3-88][^t3-89][^t3-90][^t3-91][^t3-92], including hybrid ML [^t3-93]. ANN (FFNN, ESN) improves DR accuracy in smart grids, used in commercial buildings with HVAC and clustering [^t3-94]. DR programs optimize peak load, aiding grid and building operators [^t3-95]. Building type impacts load: residential (diurnal, weather-driven), commercial (weekday peaks), industrial (complex) [^t3-96][^t3-97][^t3-98]. ANN or hybrid models excel for national peak forecasts [^t3-93], but ANN needs extensive data, limiting building-scale use [^t3-99]. Methods such as EMD, particle warm optimization, and support vector regression (SVR) outperformed other methods in long-term national forecasting [^t3-100]. Generally there is a gap in the literature regarding peak load forecasting, especially short-term and at building scales.

**Table 3.7.** Representative scientific papers on peak load and electrical load forecasting

| **Ref.** | **Horizon** | **Load** | **Method** | **Topic** |
| --- | --- | --- | --- | --- |
| [^t3-74] | STLF | Utility | GRU with DTW pre-processing | Deep learning for daily peak load forecasting |
| [^t3-75] | LTLF | National | SARIMAX, ANN, SVR, ANN | Comparative study of traditional, ML, and hybrid models for peak load forecasting |
| [^t3-76] | STLF | Small Industrial Facilities | Ensemble models with feature selection and modified isolation forest | Peak-load forecasting under limited information environments |
| [^t3-77] | VSTLF | EV Charging Stations | ANN, RNN, GRU, SAE, Bi-ANN | Super-short-term EV charging load forecasting using deep learning |
| [^t3-78] | STLF | EV Charging Stations | GRU, ANN, RNN, ANN | Short-term EV charging station load forecasting with deep learning |
| [^t3-101] | STLF | Utility | Regression based with transformation function | Regression-based peak load forecasting with transformation |
| [^t3-79] | STLF | Residential | Deep recurrent neural network with ANN | Optimal load dispatch in microgrid using deep learning |
| [^t3-80] | STLF | Residential | Decision-support system | Intelligent home energy management for demand response |
| [^t3-81] | STLF | Industrial | Linear programming routine | Grid-connected PV-battery storage system optimization |
| [^t3-82] | STLF | Utility | ANN | Artificial neural network short-term load forecasting |
| [^t3-83] | LTLF | National | ANN | Peak load forecasting in Taiwan with ANN |

In this work, we compare four forecasting models of increasing complexity. The aim is to check whether more complex methods improve peak load and hourly forecasting, and to try balancing simplicity, interpretability, and accuracy. The selected models are a SP model, a statistical model, a SARIMA model, and a LSTM neural network enhanced by EMD for better feature extraction. They were chosen for their lightweight computational requirements, making them ideal for deployment on small industrial PCs and even edge devices like sensors [^t3-102][^t3-103]. These models balance efficiency and performance, ensuring real-time processing without the need for heavy computational resources. Their streamlined architecture allows for easy implementation in industrial environments, enabling seamless integration into existing systems with minimal power consumption and hardware constraints. This makes them a practical choice for applications where space, energy, and processing capabilities are limited. While LSTM-based models have been explored in the literature for load forecasting, their application to peak load forecasting is limited. For instance, in [^t3-104] the authors introduce a deep Bi-LSTM sequence-to-sequence model for day-ahead peak demand forecasting, focusing on residential settings and specific events such as holidays. However, their work did not include a comprehensive comparison with simpler or classical forecasting methods. Similarly, the work by Rubasinghe et al. [^t3-105] implemented a CNN-LSTM model for long-term monthly peak load forecasting, targeting multi-year horizons suitable for strategic grid planning, rather than short-term operational needs. Both studies highlight the potential of LSTM-based architectures but do not address short-horizon hourly or daily peak time predictions. Additionally, there are very few studies targeting peak hour forecasting [^t3-106], a task that is crucial for energy optimization and peak shaving. Our work provides a systematic comparison of forecasting models for both real-time peak load and peak hour prediction. This comparison provides guidance on selecting interpretable and computationally efficient models. Results are also analyzed using tools such as: statistical analysis, time series decomposition, and the Augmented Dicky Fuller (ADF) stationarity test. This is to assess whether advanced models significantly improve forecasting performance or if well-designed simple statistical methods, tuned on the basis of a robust data analysis, are still sufficient.

The paper is structured as follows: the [Methods](#thesis-3-making-better-forecasts-elba/methods) section describes the employed forecasting methods. The [Case Study](#thesis-3-making-better-forecasts-elba/case-study) section investigates industrial and residential case study scenarios, and the [Results](#thesis-3-making-better-forecasts-elba/results-2) and [Conclusion](#thesis-3-making-better-forecasts-elba/conclusion) sections present the comparative analysis results and conclusions, respectively.

### Methods

The flow diagram of Figure 3.16 summarizes the methodology used to identify the models parameters and forecast peak load. To perform peak load and peak hour forecasting for both industrial and residential scenarios, we employ four models with an increasing complexity: SP, a statistical model, SARIMA, and LSTM-EMD for day-ahead (that is in STLF) forecasting, comparing their performance.

The persistence model serves as the simplest benchmark in forecasting. This method, while basic, provides a reference point against which more complex models can be compared. It helps determine whether more advanced models truly improve forecasting accuracy or if a simple assumption suffices.

![Flow diagram of methodology used for peak load forecasting](img/blog/thesis/ch3/method-flow.png)
**Figure 3.16.** Flow diagram of methodology used for peak load forecasting.

We introduce a statistical model, which offers a more refined benchmark by incorporating seasonal averages of historical data. As a more traditional time series approach, we employ SARIMA, a widely used regression forecasting model. SARIMA builds upon ARIMA, a well-established method that combines autoregression, differencing, and moving averages to model complex dependencies in time series data. Although SARIMA is more advanced than simple heuristic models, it does not incorporate ML techniques. Finally, we develop an LSTM, an ML-based method designed to model nonlinear and complex relationships within the data, with an additional pre-processing step using EMD, developed in [^t3-85]. Unlike SARIMA, which relies on predefined statistical assumptions, LSTMs learn directly from the data through interconnected layers of artificial neurons in a recurrent structure. By fine-tuning hyperparameters such as the number of neurons, layers, and length of input sequence, the LSTM-EMD can provide superior forecasting accuracy, particularly in scenarios where relationships between variables are not strictly linear or stationary.

The data, which are measurements of load real power averaged over 1-hour intervals, underwent cleaning of missing indices and statistical outliers that could affect the accuracy of the forecast. This step ensured that the models were trained on relevant and high-quality data, minimizing the risk of skewed predictions due to anomalies or inconsistencies. Missing indices or data are replaced with the value according to persistence (see the [Persistence](#thesis-3-making-better-forecasts-elba/persistence) section) with the lag equal to one day. Statistical outliers are detected by a hybrid z-score and k-mean clustering method developed in [^t3-85]. Details about the datasets are shown in Table 3.8.

Next, each dataset was split into train (first 90%) and test (last 10%) sub-sets to ensure effective model training and generalization. The training set was used to develop the models, while the testing set assessed their predictive performance on unseen data. Finally, the performances of the different models were compared to determine their effectiveness in forecasting peak load and peak hour demand.

**Table 3.8.** Characteristics of the datasets after cleaning of bad data and outliers

| **Characteristic** | **Industrial** | **Residential** |
| --- | --- | --- |
|  | **Building** | **Building** |
| Units | p.u. | kW (p.u.) |
| Maximum | 0.76 | 4.45 (1.0) |
| Mean | 0.55 | 0.69 (0.15) |
| Standard Deviation | 0.11 | 0.94 (0.14) |
| Autocorrelation: 1 day / 1 week | 0.43 / 0.88 | 0.49 / 0.40 |
| ADF: Statistic / 1% critical value | -19.5 / -3.4 | -10.2 / -3.4 |
| Length | 3 years | 4 years |
| Interval | 1 hour | 1 hour |
| Location | Italy | USA |

#### Persistence

The NP model is the simplest forecasting model to implement and is typically used as a benchmark. It operates on the principle that the forecasted value for a given day ($\hat{y_t}$) is estimated by the value from some previous measured value. With a slight modification for seasonal time series data we can lag he time series by the seasonal period $M$, for SP ($Y_{t-M}$) as shown in (3.19).

$$
\centering \hat{y}_t = y_{t-N} \tag{3.19}
$$

The only model parameter $N$ is chosen to be either $1$ or $7$ days, depending on which is associated with a higher autocorrelation value. This resulted in an $N$ of $7$ for the industrial dataset and $1$ for the residential. The differing $N$-values is due to the different seasonalities present in each dataset. The industrial weekly seasonality is clearly evident in the autocorrelation plot in Figure 3.17 which shows strong peaks at hourly lags corresponding to the same day of the week, whereas the residential load mostly exhibits a daily seasonality.

![Autocorrelation coefficient for the entire datasets of the load scenarios](img/blog/thesis/ch3/autocorr1.png)
**Figure 3.17.** Autocorrelation coefficient for the entire datasets of the load scenarios.

#### Statistical

The statistical model used in this study operates by determining the most likely value for each forecast day through a simple average that incorporates daily and weekly seasonality, as shown in (3.20). While the natural logarithm transformation is commonly applied in statistical load forecasting to stabilize variance and address potential skewness, we opted to model the load in its original scale. This decision was made to preserve the original scale of the load, ensuring more interpretable results, which is important for practical deployment in operational settings.

This statistical model is more complex than the SP model and is based on the assumption that the peak load and hour of day tends to follow a random walk over months and years.

$$
\begin{cases} \begin{aligned} \hat{y}_{L,d} &= \frac{1}{N_w} \sum_{w=0}^{N_w-1} y_{L,d,w}\ \\ \hat{y}_{H,d} &= \frac{1}{N_w} \sum_{w=0}^{N_w-1} y_{H,d,w}\ \\ \end{aligned} \end{cases} \tag{3.20}
$$

where:

- $y_L,\hat{y}_L \in \mathbb{R}_{\ge 0}$ are the measured and estimated daily peak loads

- $y_{H},\hat{y}_{H} \in \{0,1,2,...23\} \subset \mathbb{N}$ are the measured and estimated daily peak hours

- $d \in \{0, 1, 2, \dots, 6\} \subset \mathbb{N}$ is the day of the week beginning on Monday

- $w \in \{0, 1, 2, \dots, N\} \subset \mathbb{N}$ is the number of the week of the total data period

#### SARIMA

The first time series model examined in this paper is SARIMA [^t3-107], a forecasting method closely related to ARIMA. SARIMA combines autoregression and moving averages with a differenced time series. Specifically, ARIMA is defined by three parameters:

- $p$ = autoregressive order, the number of lagged measurements of the differenced series;

- $d$ = differencing degree, the number of times is differenced to achieve stationarity;

- $q$ = moving average order, the number of lagged forecast errors.

SARIMA builds upon the ARIMA model by adding a seasonal component to account for patterns that recur at regular time intervals. It introduces four additional parameters, known as the seasonal parameters $P$, $D$, and $Q$, which function similar to the $p$, $d$, and $q$ from ARIMA but apply only to the seasonal component of the data. Finally a lag value $s$ indicates the seasonal period of the data, which is 168 for the industrial scenario and 24 for the residential scenario.

The complete set of parameters has been optimized separately for both peak load and peak hour in each case. Training is performed on a sequence of length $L$ of past measured peak values or hours to predict the next day’s peak value or hour. Parameter optimization is performed using the modified Powell’s method to minimize MSE. The SARIMA forecaster is re-trained every day since training is computationally inexpensive very effective in practice. Hyperparameter tuning is performed by random search and only on the train data set so as to not overfit the test set.

#### LSTM

The proposed novel method is based on the LSTM, which simulates the structure of human neurons and their many interconnections (synapses). These artificial neurons receive input data ($x$), process it by multiplying with a specific weight ($W$) and adding a bias ($b$), which are all unique to each neuron. The neuron’s output is then passed through an activation function ($\sigma$), which introduces non-linearity to the neural response as shown in (3.21). The two primary activation functions used are the Rectified Linear Unit (ReLU) and the sigmoid function, which helps minimize backpropagation errors. The LSTM, specifically, is based on the recurrent neuron, which recursively processes each element of the input sequence in addition to the output of the same neuron. This provides a kind of memory effect that is useful in processing data time series. The LSTM algorithm adds additional so-called gates to selectively remember and forget data, as well as an additional output called the cell state. These functions reduce this short-term memory and increase trainability by reducing the exploding gradient problem. The outputs from the first layer of neurons can be passed to subsequent LSTM or normal MLP layers as inputs, where this second layer of neurons will generate its own outputs. This process can be repeated multiple times depending on the complexity of the data and the level of precision required in the forecast, creating deep neural networks.

$$
y = \sigma(W \cdot x + b) \tag{3.21}
$$

The novel LSTM peak forecasting model proposed in this work includes multiple LSTM and ANN layers, with a pre-processing step of EMD for enhanced feature extraction. The model takes an input sequence of past hourly measurements and outputs a single peak load or hour value for the next day. Each model is trained on the test data set, minimizing MSE via the Adam optimizer, usually for several to dozens of epochs, or repetitions through the entire train data set. In addition certain hyper-parameters of the LSTM model must be tuned: the length of each input sequence, the number, type, and dimensions of each layer, and any other inputs given to the model besides the historical measurements, which are called features. To determine the optimal set of hyper-parameters, a two-stage random search was conducted. In the first stage a very large search space is included but each model only trains for until the validation set, which is a random 20% of the train set, loss increases in any single epoch. In the second stage the search space is limited to the top 100 best performing models from the first stage, but they are trained until the validation stops decreasing for 25 consecutive epochs. The final hyper-parameters are given in Table  3.11.

![Decomposition of the peak load (left) and peak hour (right) time series for the residential scenario](img/blog/thesis/ch3/residential-peak-load-decomposition.png)
![Decomposition of the peak load (left) and peak hour (right) time series for the residential scenario](img/blog/thesis/ch3/residential-peak-hour-decomposition.png)
**Figure 3.18.** Decomposition of the peak load (left) and peak hour (right) time series for the residential scenario. For both peak load and hour the magnitude of the seasonal component is relatively low. The SARIMA model has no capability to forecast the noise, but succeeds at predicting the trend. (a) . (b) .

#### Evaluation framework

To assess which model better predicts peak load and peak hour, three metrics were considered:

- NMAE, defined in (2.2).

- Accuracy (abbreviated sometimes as ACC) is the ratio of the total correct predictions to the total number of predictions, and can be expressed as a value from 0.0 to 1.0 or as a percentage, as in (3.22).

  $$
  \text{ACC} = \frac{\text{Number of Correct Predictions}}{\text{Total Number of Predictions}} \tag{3.22}
  $$

- Skill score (or often just *skill*) is a performance factor which typically ranges from 0 (the forecast is equal to the chosen benchmark, persistence in this work) to 1 (the forecast is equal to the perfect forecast, the true values), but can also go negative if the forecast is worse than the benchmark forecast.

  $$
  \text{Skill}_{NMAE} = \frac{ NMAE_{forecast} - NMAE_{persistence} } { NMAE_{perfect} - NMAE_{persistence} } \times 100 \tag{3.23}
  $$

  $$
  \text{Skill}_{ACC} = \frac{ACC_{forecast} - ACC_{persistence}}{ACC_{perfect} - ACC_{persistence}} \times 100 \tag{3.24}
  $$

The metric NMAE is used for peak load values, while accuracy was used for peak hour. Accuracy is also used as a core metric during the training phase, where the model is framed as a classification problem. Skill instead is a representation of the errors normalized to the benchmark persistence and perfect error values.

#### Time Series Decomposition

The time series were decomposed using a convolutional filter to extract the trend and a moving average of the de-trended series to find the seasonal component. This is helpful to better understand why each forecast model succeeded or failed at the prediction task. The components in which the time series have been divided are:

- Trend: The trend component reflects the long-term direction or pattern in the data. Analyzing the trend helps uncover underlying patterns.

- Seasonality: The seasonality component represents recurring and predictable patterns that occur over shorter time periods, typically within a year. It reflects regular variations influenced by factors such as the calendar, weather, or other recurring events.

- Noise: The noise component represents random and unpredictable fluctuations in the time series that cannot be linked to the trend or seasonality. It encompasses factors like measurement errors, random events, or unexplained influences. The noise component is typically assumed to follow a stationary and uncorrelated distribution.

### Case Study

This research centers on two separate electric load datasets, each from a different scenario: an industrial and a residential building. Both datasets consist of hourly average power measurements data capturing the electric load in these buildings. To forecast the daily peak load 24 hours in advance, we identified the maximum load values for each day and noted the specific hour at which they occurred. A detailed summary of the features of these datasets is provided in Table 3.8.

![Decomposition of the peak load (left) and peak hour (right) time series for the industrial scenario](img/blog/thesis/ch3/industrial-peak-load-decomposition.png)
![Decomposition of the peak load (left) and peak hour (right) time series for the industrial scenario](img/blog/thesis/ch3/industrial-peak-hour-decomposition.png)
**Figure 3.19.** Decomposition of the peak load (left) and peak hour (right) time series for the industrial scenario. For both peak load and hour all three components are significant, although the trend only occasionally so for peak load. The successful models will need to forecast noise and seasonality, though SARIMA has no capability to forecast the purely stochastic noise. (a) . (b) .

The difference in data volume between the residential and industrial cases is significant. The residential dataset used in this study was collected from a Habitat for Humanity Zero Energy Home located in Wheat Ridge, Colorado. It was in 2005 through a collaboration with NREL, and has been continuously monitored for 17 years, making it one of the longest dataset for buildings, particularly valuable for residential energy analysis and forecasting applications since it is publicly available [^t3-108]. Measurements include electric power consumption from 9 channels, plus other consumptions as natural gas usage and hot water flow. The data is available at both 60-minute and 5-minute resolutions. While this vast dataset offers valuable insights into temporal trend fluctuations, it also reveals several abrupt changes that could compromise model performance. To address this, our analysis focuses on the two most stable years, 2018 and 2019. Of this period, one and a half years serve as the training set, with the remainder designated for testing, as illustrated in Figure 3.20. Data from earlier years exhibit distinct trend patterns, while later years are influenced by the unprecedented effects of the COVID-19 pandemic.

The industrial dataset was collected from a paper mill located in northern Italy. The dataset includes detailed measurements of electrical power consumption, recorded at a high temporal resolution. The dataset is confidential and cannot be publicly shared. It includes all three available years.

![Load scenarios analyzed: residential (above) and industrial (below)](img/blog/thesis/ch3/all-data.png)
**Figure 3.20.** Load scenarios analyzed: residential (above) and industrial (below).

The time-series components outlined in the [Methods](#thesis-3-making-better-forecasts-elba/methods) section are presented in Figures  3.19(a) and  3.19(b) for the industrial case, and Figures  3.18(a) and  3.18(b) for the residential case.

One notable observation is the presence of weekly seasonality (only the first four weeks of data are plotted, for clarity). The seasonal component is more pronounced in the industrial case. To evaluate the level of noise in the data, we applied a moving average smoothing technique with a window of 24 time steps, corresponding to the hourly resolution of the dataset. The noise component was computed as the difference between the original time series and the smoothed signal. For the industrial case, the resulting noise had a standard deviation of 0.04 and a variance of 0.0017, indicating a low level of variability. In contrast, the residential case exhibited a standard deviation of 0.82 and a variance of 0.68, reflecting a significantly higher degree of variability. Outlier detection was also performed based on the distribution of the estimated noise. Specifically, data points exceeding three standard deviations from the mean were classified as outliers. Using this approach, we identified 1.62% of the data points as outliers in the residential dataset and 0.28% in the industrial dataset.

Additionally, both datasets for the peak hour exhibit a higher noise component, which results in reduced forecast accuracy. For the residential case, the estimated noise has a standard deviation of 4.20 and a variance of 17.60, while the industrial dataset showed a higher standard deviation of 7.49 and a variance of 56.08. This is further evident in the two peak hour box plots (Figure 3.21), where the data distribution, broken down by the days of the week, shows wide quartile ranges. This indicates that the measurements can vary significantly each day, except on weekends for the industrial case.

The components outlined in the [Methods](#thesis-3-making-better-forecasts-elba/methods) section are illustrated in Figures 3.19(a) and 3.19(b) for the industrial case, and Figures 3.18(a) and 3.18(b) for the residential case. A noticeable feature in the data is the presence of weekly seasonality (only the first month is plotted for clarity). This seasonal pattern is more pronounced in the industrial scenario. Additionally, both datasets exhibit a higher noise component during peak hours, which negatively impacts forecast accuracy. This effect is further reflected in the peak-hour box plots (Figure 3.21), where the data distribution by day of the week reveals wide quartile ranges. This indicates that measurements can vary significantly each day, except on weekends in the industrial case, where the variability is lower.

![Peak Hour Box Plot](img/blog/thesis/ch3/residential-peak-hour-box-plot.png)
![Peak Hour Box Plot](img/blog/thesis/ch3/industrial-peak-hour-box-plot.png)
**Figure 3.21.** Peak Hour Box Plot. (a) Residential, y-axis: Load \[kW\]. (b) Industrial, y-axis: Load \[p.u.\].

### Results

![Comparison peak load forecasted by the proposed model and true values for an example week (on the left) and averaged on the entire dataset (](img/blog/thesis/ch3/bars-new-res.png)
![Comparison peak load forecasted by the proposed model and true values for an example week (on the left) and averaged on the entire dataset (](img/blog/thesis/ch3/bars-new-ind.png)
**Figure 3.22.** Comparison peak load forecasted by the proposed model and true values for an example week (on the left) and averaged on the entire dataset (on the right). (a) Residential. (b) Industrial.

**Table 3.9.** Performance comparison in terms of NMAE and skill regarding the peak load forecast and accuracy (ACC) and skill regarding the peak hour forecast.

| **Methods** | **Industrial** |  | **Residential** |  |
| --- | --- | --- | --- | --- |
|  | Peal load | Peak hour | Peal load | Peak hour |
|  | NMAE (Skill) | ACC (Skill) | NMAE (Skill) | ACC (Skill) |
| Persistence | 0.0478 | 15.7% | 0.074 | 6.9% |
| Statistical | 0.065 (-39.1%) | 21.3% (6.6%) | 0.141 (-91.0%) | 13.1% (6.7%) |
| SARIMA | 0.043 (7.1%) | 18.7% (3.5%) | 0.067 (10.1%) | 9.0% (2.2%) |
| LSTM-EMD | 0.009 (81.5%) | 26.4% (12.6%) | 0.072 (2.7%) | 19.9% (13.9%) |

This section presents the results from each model along with a detailed analysis and discussion. Figure  3.22 presents the graph of a week and the average on the full dataset comparing the performances of all the models proposed in the study, illustrating the behavior of the forecasted peak load against actual values for both the industrial and residential cases.

#### Persistence

Figures 3.22 illustrates the forecasted peak load compared to actual values for both the industrial and residential cases over a typical week and the average on the full dataset. The SP model demonstrates a reasonably accurate prediction, especially considering its simplicity.

Meanwhile, the box plots (Figure 3.23) display the distributions of peak hours and forecast residuals across different days of the week. Notably, the industrial case exhibits lower uncertainty compared to the residential case. The dispersion increases for the predicted peak hour, and the residential dataset shows a significantly wider range between the first and third quartiles than the industrial dataset. In both cases, the residuals’ box plots are reassuring, as they indicate a mean value close to zero and a narrow interquartile range.

As presented in Table 3.9, the NMAE are lower than expected for a model of this simplicity, although their values increase in the residential scenario due to the influence of weekly seasonality. Notably, the accuracy of peak hour predictions in the residential case is significantly lower, attributed to the more irregular data distribution and weaker seasonal patterns.

![Persistence Residuals Box Plot](img/blog/thesis/ch3/residential-naive-residual-values.png)
![Persistence Residuals Box Plot](img/blog/thesis/ch3/industrial-naive-residual-values.png)
**Figure 3.23.** Persistence Residuals Box Plot. (a) Residential, y-axis: Load \[kW\]. (b) Industrial, y-axis: Load \[p.u.\].

#### Statistical

The Table 3.9 indicates that the statistical model provides a better estimation of the peak hour data than peak load data compared to the benchmark case. This finding is further supported by the plots in Figure 3.24. Specifically, in the residential case, the peak load prediction exhibits quite a low skill.

By examining the NMAE values in the error table, we observe an improvement in the industrial case compared to the benchmark. However, for the residential case, as previously discussed, the same conclusion cannot be made. On a positive note, the accuracy value has increased.

The slightly lower ADF statistic (Table 3.8) of the industrial scenario, which is to say a slightly less stationary time series, may explain the statistical model’s advantage in the industrial scenario compared to residential. This is because the statistical model is more robust to changes in the data distribution over time, due to its simple nature of calculating the expected value of a given weekday’s random variable of all previously measured values.

![Statistical Residuals Box Plot](img/blog/thesis/ch3/residential-probabilistic-residual.png)
![Statistical Residuals Box Plot](img/blog/thesis/ch3/industrial-probabilistic-residual-values.png)
**Figure 3.24.** Statistical Residuals Box Plot. (a) Residential, y-axis: Load \[kW\]. (b) Industrial, y-axis: Load \[p.u.\].

#### SARIMA

The SARIMA parameters obtained from the random-search, minimizing test set MAE, are shown in Table 3.10.

**Table 3.10.** SARIMA parameters for different scenarios: (p,d,q)(P,D,Q)-s

| **Scenario** | **Time series** | **Parameters** |
| --- | --- | --- |
| Industrial | Peak Load | (1, 0, 7)(2, 0, 1)-30 |
| Industrial | Peak Hour | (0, 0, 0)(1, 0, 1)-30 |
| Residential | Peak Load | (3, 0, 2)(0, 0, 1)-24 |
| Residential | Peak Hour | (7, 1, 4)(0, 1, 0)-20 |

A visual inspection of the graphs (Figure 3.22) reveals that the SARIMA model outperforms all other models for the residential but not industrial case. This conclusion is further supported by the box plots (Figure 3.25) and the error values in Table 3.9, where NMAE is lower compared to the persistence benchmark, and accuracy is also improved. Since Table 3.8 confirms the stationary of the data in both scenarios, given that the ADF statistic is much lower than the 1% critical value, and therefor it is not implausible that SARIMA could perform well. Additionally, SARIMA can suffer when there are multiple strong seasonalities in the data, but the relative similarity between 1 day and 7 day autocorrelation factors suggests this is not the case.

![SARIMA model residuals Box Plot](img/blog/thesis/ch3/residential-sarima-residual.png)
![SARIMA model residuals Box Plot](img/blog/thesis/ch3/sarima-residual.png)
**Figure 3.25.** SARIMA model residuals Box Plot. (a) Residential, y-axis: Load \[kW\]. (b) Industrial, y-axis: Load \[p.u.\].

#### LSTM-EMD

The novel LSTM-EMD model was trained to predict the peak load and the hour in which it would occur by giving as inputs, the month, the day of the month, the day of the week, the peak value of the previous $k$ days, and the correspondent peak load hours. Confidence in the results is high, given that several years of data were available for training and a distinct test data set was used to confirm the generalization results.

**Table 3.11.** Hyper-parameter values in this order: input number of days of historical peak value or load measurements, LSTM hidden dimension, ANN units, dropout

| **Scenario** | **Time series** | **Hyper Parameters** |
| --- | --- | --- |
| Industrial | Peak Load | (24, 96, 96, 0.1) |
| Industrial | Peak Hour | (1, 256, 128, 0.0) |
| Residential | Peak Load | (5, 2096, 80, 0.0) |
| Residential | Peak Hour | (1, 512, 16, 0.0) |

This method outperforms the SP and Statistical model benchmarks in all cases, and outperforms SARIMA in three of the four cases. Only the residential peak load forecast skill is lower for LSTM than for SARIMA, at 2.7% compared to 10.1% respectively. It may be at the very large LSTM dimension of 2096 contained enough parameters to overfit the training data despite using the early stopping mechanism to limit this effect. Oddly more dropout did seem to improve the test set loss, but this could be simply because the maximum dropout value during hyper-parameter optimization was 0.2, wheres 0.3 or greater may have been necessary to reduce overfitting.

The most encouraging result and strongest indication of the success of the novel LSTM-EMD structure is the 81.5% skill for the industrial peak load forecast, which is an order of magnitude of skill improvement over the next best model, SARIMA. Also this is by far the largest skill of any model in the research, possibility indicating further improvements could have been made in the industrial peak hour forecast (12.6% skill) and both residential forecasts.

![LSTM Residuals Box Plot](img/blog/thesis/ch3/residential-ann-residual-values.png)
![LSTM Residuals Box Plot](img/blog/thesis/ch3/industrial-ann-residual-values.png)
**Figure 3.26.** LSTM Residuals Box Plot. (a) Residential, y-axis: Load \[kW\]. (b) Industrial, y-axis: Load \[p.u.\].

### Conclusion

In conclusion, evaluating the feasibility of load forecasting for both scenarios is essential. The results indicate that the models achieve higher accuracy in predicting the industrial scenario. This is largely due to the more seasonal and pattern or event-driven energy demand of an industrial plant operating at full capacity during the workweek, in contrast to the more stochastic demand profile of a residential setting. Analyzing the box plots of actual samples from both scenarios reveals that peak hour predictions exhibit a high degree of randomness. These challenges highlight the difficulties the models face in accurately forecasting the peak hour. Additional observations can be made regarding the LSTM-EMD model: its relatively poor performance in forecasting the peak load for the residential case may be attributed to overfitting a large number of parameters, despite the substantial quantity of training data and efforts to limit overfitting. It is important to consider potential improvements for future work. The LSTM-EMD would likely require $k$-fold cross validation to increase generalization, by creating $k$ test data sets rather than just one. Furthermore increasing the data set size with transfer learning or the use of synthetic data would most likely be beneficial.

Given the poor results in hour accuracy for the all model in both the residential and industrial cases, noting that no model achieves more than 26.4% accuracy, more emphasis could be places on statistical methods such as Bayesian inference to increase accuracy. Additionally, it would be reasonable to explore the implementation of other ML models such as transformers and convolutional neural networks.

The best results overall come from the LSTM-EMD and SARIMA models, which is likely due to the presence of all three time series components - trend, seasonality, and noise - but an otherwise well-behaved statistical variation in time, allowing these two models to learn patterns in the past and extrapolate them into the near future.

Finally, it is important to highlight that incorporating exogenous factors such as temperature, meteorological conditions, and others could enhance the accuracy of more complex models like LSTM-EMD and SARIMA especially in the residential case, where certain load patterns could be temperature or sunlight dependent.

## References

[^t3-1]: R. J. Hyndman, G. Athanasopoulos, "Forecasting: Principles and practice", OTexts, 2018.
[^t3-2]: R. J. Hyndman, others, "Another look at forecast-accuracy metrics for intermittent demand", *Foresight: The International Journal of Applied Forecasting*, vol. 4, pp. 43-46, 2006.
[^t3-3]: M. Wood, E. Ogliari, S. Leva, "Peak shaving with bifacial solar PV: Simulated storage battery dispatch for electric vehicle charging", *2024 IEEE international conference on environment and electrical engineering and 2024 IEEE industrial and commercial power systems europe (EEEIC i&CPS europe)*, pp. 1-6, 2024. [doi](https://doi.org/10.1109/EEEIC/ICPSEurope61470.2024.10751488)
[^t3-4]: A. Phadke, "2035: Plummeting solar, wind and battery costs can accelerate our clean electricity future; goldman school of public policy", *University of California Berkeley: Berkeley, CA, USA*, 2020.
[^t3-5]: R. L. Fares, M. E. Webber, "The impacts of storing solar energy in the home to reduce reliance on the utility", *Nature Energy*, vol. 2, pp. 1-10, 2017.
[^t3-6]: A. Borghetti, et al., "Short-term scheduling and control of active distribution systems with high penetration of renewable resources", *IEEE Systems Journal*, vol. 4, pp. 313-322, 2010.
[^t3-7]: M. Graziano, K. Gillingham, "Spatial patterns of solar photovoltaic system adoption: The influence of neighbors and the built environment", *Journal of Economic Geography*, vol. 15, pp. 815-839, 2015.
[^t3-8]: T. Simpkins, et al., "REopt: A Platform for Energy System Integration and Optimization", vol. Volume 2: Economic, Environmental, and Policy Aspects of Alternate Energy; Fuels and Infrastructure, Biofuels and Energy Storage; High Performance Buildings; Solar Buildings, Including Solar Climate Control/Heating/Cooling; Sustainable Cities and Communities, Including Transportation; Thermofluid Analysis of Energy Systems, Including Exergy and Thermoeconomics, 2014. [doi](https://doi.org/10.1115/ES2014-6570)
[^t3-9]: S. Polimeni, L. Moretti, G. Manzolini, S. Leva, L. Meraldi, P. Raboni, "Numerical and experimental testing of predictive EMS algorithms for PV-BESS residential microgrid", *2019 IEEE milan PowerTech*, pp. 1-6, 2019.
[^t3-10]: A. Mellit, A. Massi Pavan, E. Ogliari, S. Leva, V. Lughi, "Advanced methods for photovoltaic output power forecasting: A review", *Applied Sciences*, vol. 10, pp. 487, 2020.
[^t3-11]: C. Voyant, et al., "Machine learning methods for solar radiation forecasting: A review", *Renewable Energy*, vol. 105, pp. 569-582, 2017.
[^t3-12]: K. B. Lindberg, S. J. Bakker, I. Sartori, "Modelling electric and heat load profiles of non-residential buildings for use in long-term aggregate load forecasts", *Utilities Policy*, vol. 58, 2019. [doi](https://doi.org/10.1016/j.jup.2019.03.004)
[^t3-13]: M. Y. Cho, J. C. Hwang, C. S. Chen, "Customer short term load forecasting by using ARIMA transfer function model", *Proceedings of the International Conference on Energy Management and Power Delivery, EMPD*, vol. 1, pp. 317-322, 1995. [doi](https://doi.org/10.1109/empd.1995.500746)
[^t3-14]: F. Amara, K. Agbossou, Y. Dubé, S. Kelouwani, A. Cardenas, S. S. Hosseini, "A residual load modeling approach for household short-term load forecasting application", *Energy and Buildings*, vol. 187, 2019. [doi](https://doi.org/10.1016/j.enbuild.2019.01.009)
[^t3-15]: K. Amarasinghe, D. L. Marino, M. Manic, "Deep neural networks for energy load forecasting", *2017 IEEE 26th international symposium on industrial electronics (ISIE)*, pp. 1483-1488, 2017. [doi](https://doi.org/10.1109/ISIE.2017.8001465)
[^t3-16]: K. Gajowniczek, T. Zabkowski, "Short term electricity forecasting based on user behavior from individual smart meter data", *Journal of Intelligent and Fuzzy Systems*, vol. 30, 2016. [doi](https://doi.org/10.3233/IFS-151748)
[^t3-17]: M. Ghofrani, M. Hassanzadeh, M. Etezadi-Amoli, M. S. Fadali, "Smart meter based short-term load forecasting for residential customers", *NAPS 2011 - 43rd north american power symposium*, 2011. [doi](https://doi.org/10.1109/NAPS.2011.6025124)
[^t3-18]: D. L. Marino, K. Amarasinghe, M. Manic, "Building energy load forecasting using deep neural networks", *IECON proceedings (industrial electronics conference)*, 2016. [doi](https://doi.org/10.1109/IECON.2016.7793413)
[^t3-19]: H. C. Wu, C. N. Lu, "A data mining approach for spatial modeling in small area load forecast", *IEEE Transactions on Power Systems*, vol. 17, pp. 516-521, 2002. [doi](https://doi.org/10.1109/TPWRS.2002.1007927)
[^t3-20]: F. Javed, N. Arshad, F. Wallin, I. Vassileva, E. Dahlquist, "Forecasting for demand response in smart grids: An analysis on use of anthropologic and structural data and short term multiple loads forecasting", *Applied Energy*, vol. 96, 2012. [doi](https://doi.org/10.1016/j.apenergy.2012.02.027)
[^t3-21]: S. V. Oprea, A. Bara, "Machine learning algorithms for short-term load forecast in residential buildings using smart meters, sensors and big data solutions", *IEEE Access*, vol. 7, pp. 177874-177889, 2019. [doi](https://doi.org/10.1109/ACCESS.2019.2958383)
[^t3-22]: P. Lusis, K. R. Khalilpour, L. Andrew, A. Liebman, "Short-term residential load forecasting: Impact of calendar effects and forecast granularity", *Applied Energy*, vol. 205, pp. 654-669, 2017. [doi](https://doi.org/10.1016/j.apenergy.2017.07.114)
[^t3-23]: B. Stephen, X. Tang, P. R. Harvey, S. Galloway, K. I. Jennett, "Incorporating practice theory in sub-profile models for short term aggregated residential load forecasting", *IEEE Transactions on Smart Grid*, vol. 8, pp. 1591-1598, 2017. [doi](https://doi.org/10.1109/TSG.2015.2493205)
[^t3-24]: Q. Yao, X. Meng, H. Wang, Y. An, "Short-term load forecasting of office building microgrid based on EA-NN", *2019 IEEE International Conference on Power, Intelligent Computing and Systems, ICPICS 2019*, pp. 408-412, 2019. [doi](https://doi.org/10.1109/ICPICS47731.2019.8942522)
[^t3-25]: J. Massana, C. Pous, L. Burgas, J. Melendez, J. Colomer, "Short-term load forecasting in a non-residential building contrasting models and attributes", *Energy and Buildings*, vol. 92, pp. 322-330, 2015. [doi](https://doi.org/10.1016/j.enbuild.2015.02.007)
[^t3-26]: D. Ramos, P. Faria, Z. Vale, J. Mourinho, R. Correia, "Industrial facility electricity consumption forecast using artificial neural networks and incremental learning", *Energies*, vol. 13, 2020. [doi](https://doi.org/10.3390/en13184774)
[^t3-27]: N. Ding, C. Benoit, G. Foggia, Y. Besanger, F. Wurtz, "Neural network-based model design for short-term load forecast in distribution systems", *IEEE Transactions on Power Systems*, vol. 31, pp. 72-81, 2016. [doi](https://doi.org/10.1109/TPWRS.2015.2390132)
[^t3-28]: M. Tan, S. Yuan, S. Li, Y. Su, H. Li, F. H. He, "Ultra-short-term industrial power demand forecasting using LSTM based hybrid ensemble learning", *IEEE Transactions on Power Systems*, vol. 35, pp. 2937-2948, 2020. [doi](https://doi.org/10.1109/TPWRS.2019.2963109)
[^t3-29]: Y. Chen, et al., "Short-term load forecasting: Similar day-based wavelet neural networks", *IEEE Transactions on Power Systems*, vol. 25, 2010. [doi](https://doi.org/10.1109/TPWRS.2009.2030426)
[^t3-30]: N. Hatziargyriou, "Microgrids: Architectures and control", 2013. [doi](https://doi.org/10.1002/9781118720677)
[^t3-31]: B. Yildiz, J. I. Bilbao, A. B. Sproul, "A review and analysis of regression and machine learning models on commercial building electricity load forecasting", *Renewable and Sustainable Energy Reviews*, vol. 73, 2017. [doi](https://doi.org/10.1016/j.rser.2017.02.023)
[^t3-32]: A. Zoha, A. Gluhak, M. A. Imran, S. Rajasegarar, "Non-intrusive load monitoring approaches for disaggregated energy sensing: A survey", *Sensors (Switzerland)*, vol. 12, 2012. [doi](https://doi.org/10.3390/s121216838)
[^t3-33]: M. H. Amini, A. Kargarian, O. Karabasoglu, "ARIMA-based decoupled time series forecasting of electric vehicle charging demand for stochastic power system operation", *Electric Power Systems Research*, vol. 140, pp. 378-390, 2016.
[^t3-34]: A. Nespoli, E. Ogliari, S. Pretto, M. Gavazzeni, S. Vigani, F. Paccanelli, "Data quality analysis in day-ahead load forecast by means of LSTM", *Proceedings - 2020 IEEE international conference on environment and electrical engineering and 2020 IEEE industrial and commercial power systems europe, EEEIC / i and CPS europe 2020*, 2020. [doi](https://doi.org/10.1109/EEEIC/ICPSEurope49358.2020.9160840)
[^t3-35]: J. Zhang, R. Verschae, S. Nobuhara, J. F. Lalonde, "Deep photovoltaic nowcasting", *Solar Energy*, vol. 176, pp. 267-276, 2018.
[^t3-36]: F. Petropoulos, et al., "Forecasting: Theory and practice", *arXiv preprint arXiv:2012.03854*, 2020.
[^t3-37]: A. Arif, Z. Wang, J. Wang, B. Mather, H. Bashualdo, D. Zhao, "Load modeling - a review", *IEEE Transactions on Smart Grid*, vol. 9, 2018. [doi](https://doi.org/10.1109/TSG.2017.2700436)
[^t3-38]: L. Ghelardoni, A. Ghio, D. Anguita, "Energy load forecasting using empirical mode decomposition and support vector regression", *IEEE Transactions on Smart Grid*, vol. 4, 2013. [doi](https://doi.org/10.1109/TSG.2012.2235089)
[^t3-39]: C. Xia, J. Wang, K. McMenemy, "Short, medium and long term load forecasting model and virtual load forecaster based on radial basis function neural networks", *International Journal of Electrical Power and Energy Systems*, vol. 32, 2010. [doi](https://doi.org/10.1016/j.ijepes.2010.01.009)
[^t3-40]: W. Kong, Z. Y. Dong, Y. Jia, D. J. Hill, Y. Xu, Y. Zhang, "Short-term residential load forecasting based on LSTM recurrent neural network", *IEEE Transactions on Smart Grid*, vol. 10, pp. 841-851, 2017.
[^t3-41]: Q. Chen, et al., "Empirical mode decomposition based long short-term memory neural network forecasting model for the short-term metro passenger flow", *PLoS ONE*, vol. 14, 2019. [doi](https://doi.org/10.1371/journal.pone.0222365)
[^t3-42]: L. Li, K. Jamieson, G. DeSalvo, A. Rostamizadeh, A. Talwalkar, "Hyperband: A novel bandit-based approach to hyperparameter optimization", *Journal of Machine Learning Research*, vol. 18, 2018.
[^t3-43]: T. Li, B. Wang, M. zhou, L. Zhang, X. Zhao, "Short-term load forecasting using optimized LSTM networks based on EMD", *2018 10th international conference on communications, circuits and systems (ICCCAS)*, pp. 84-88, 2018. [doi](https://doi.org/10.1109/ICCCAS.2018.8769255)
[^t3-44]: A. Goia, C. May, G. Fusai, "Functional clustering and linear regression for peak load forecasting", *International Journal of Forecasting*, vol. 26, 2010. [doi](https://doi.org/10.1016/j.ijforecast.2009.05.015)
[^t3-45]: M. S. Elnozahy, M. M. A. Salama, R. Seethapathy, "A probabilistic load modelling approach using clustering algorithms", *IEEE power and energy society general meeting*, 2013. [doi](https://doi.org/10.1109/PESMG.2013.6672073)
[^t3-46]: C. Sun, A. Shrivastava, S. Singh, A. Gupta, "Revisiting unreasonable effectiveness of data in deep learning era", *Proceedings of the IEEE international conference on computer vision*, pp. 843-852, 2017.
[^t3-47]: M. Banko, E. Brill, "Scaling to very very large corpora for natural language disambiguation", *Proceedings of the 39th annual meeting of the association for computational linguistics*, pp. 26-33, 2001.
[^t3-48]: A. Géron, "Hands-on machine learning with scikit-learn and TensorFlow : Concepts, tools, and techniques to build intelligent systems", *O’Reilly Media*, 2017.
[^t3-49]: B. W. Yap, C. H. Sim, "Comparisons of various types of normality tests", *Journal of Statistical Computation and Simulation*, vol. 81, pp. 2141-2155, 2011.
[^t3-50]: P. J. Brockwell, P. J. Brockwell, R. A. Davis, R. A. Davis, "Introduction to time series and forecasting", Springer, 2016.
[^t3-51]: M. Butler, D. Kazakov, "The effects of variable stationarity in a financial time-series on artificial neural networks", *2011 IEEE Symposium on Computational Intelligence for Financial Engineering and Economics (CIFEr)*, pp. 1-8, 2011.
[^t3-52]: R. J. Hyndman, S. Fan, "Density forecasting for long-term peak electricity demand", *IEEE Transactions on Power Systems*, vol. 25, pp. 1142-1153, 2009.
[^t3-53]: M. Fabbri, G. Moro, "Dow jones trading with deep learning: The unreasonable effectiveness of recurrent neural networks.", *7th International Conference on Data Science, Technology and Applications (DATA 2018)*, pp. 142-153, 2018.
[^t3-54]: N. E. Huang, et al., "The empirical mode decomposition and the hilbert spectrum for nonlinear and non-stationary time series analysis", *Proceedings of the Royal Society of London. Series A: mathematical, physical and engineering sciences*, vol. 454, pp. 903-995, 1998.
[^t3-55]: H. Liang, S. L. Bressler, E. A. Buffalo, R. Desimone, P. Fries, "Empirical mode decomposition of field potentials from macaque V4 in visual spatial attention", *Biological Cybernetics*, vol. 92, 2005. [doi](https://doi.org/10.1007/s00422-005-0566-y)
[^t3-56]: D. Lee, K. Kim, "Recurrent neural network-based hourly prediction of photovoltaic power output using meteorological information", *Energies*, vol. 12, pp. 215, 2019.
[^t3-57]: S. Hochreiter, J. Schmidhuber, "Long short-term memory", *Neural computation*, vol. 9, pp. 1735-1780, 1997.
[^t3-58]: D. P. Kingma, J. Ba, "Adam: A method for stochastic optimization", *arXiv preprint arXiv:1412.6980*, 2014.
[^t3-59]: L. Li, K. Jamieson, G. DeSalvo, A. Rostamizadeh, A. Talwalkar, "Hyperband: A novel bandit-based approach to hyperparameter optimization", *The Journal of Machine Learning Research*, vol. 18, pp. 6765-6816, 2017.
[^t3-60]: I. Stančin, A. Jović, "An overview and comparison of free python libraries for data mining and big data analysis", *2019 42nd international convention on information and communication technology, electronics and microelectronics (MIPRO)*, pp. 977-982, 2019. [doi](https://doi.org/10.23919/MIPRO.2019.8757088)
[^t3-61]: G. Manzolini, et al., "Impact of PV and EV forecasting in the operation of a microgrid", *Forecasting*, vol. 6, pp. 591-615, 2024. [doi](https://doi.org/10.3390/forecast6030032)
[^t3-62]: S. Makridakis, E. Spiliotis, V. Assimakopoulos, "Predicting/hypothesizing the findings of the M5 competition", *International Journal of Forecasting*, vol. 38, pp. 1337-1345, 2022.
[^t3-63]: A. Vaswani, et al., "Attention is all you need", *Advances in neural information processing systems*, vol. 30, 2017.
[^t3-64]: A. Radford, K. Narasimhan, T. Salimans, I. Sutskever, others, "Improving language understanding by generative pre-training.(2018)", 2018.
[^t3-65]: S. Matrone, E. Ogliari, A. Nespoli, S. Leva, "Electric vehicle supply equipment day-ahead power forecast based on deep learning and the attention mechanism", *IEEE Transactions on Intelligent Transportation Systems*, 2024.
[^t3-66]: M. Wood, E. Ogliari, A. Nespoli, T. Simpkins, S. Leva, "Day ahead electric load forecast: A comprehensive LSTM-EMD methodology and several diverse case studies", *Forecasting*, vol. 5, pp. 297-314, 2023.
[^t3-67]: A. Nielsen, "Practical time series analysis: Prediction with statistics and machine learning", O’Reilly Media, 2019.
[^t3-68]: C. Wang, X. Chen, C. Wu, H. Wang, "AutoTS: Automatic time series forecasting model design based on two-stage pruning", *arXiv preprint arXiv:2203.14169*, 2022.
[^t3-69]: A. Kavousian, R. Rajagopal, M. Fischer, "Determinants of residential electricity consumption: Using smart meter data to examine the effect of climate, building characteristics, appliance stock, and occupants’ behavior", *Energy*, vol. 55, pp. 184-194, 2013.
[^t3-70]: A. W. Yao, S. Chi, J. Chen, "An improved grey-based approach for electricity demand forecasting", *Electric Power Systems Research*, vol. 67, pp. 217-224, 2003.
[^t3-71]: IEA, "Electricity market report 2023", IEA, Paris, 2023. [link](https://www.iea.org/reports/electricity-market-report-2023)
[^t3-72]: K. G. Boroojeni, M. H. Amini, S. Bahrami, S. S. Iyengar, A. I. Sarwat, O. Karabasoglu, "A novel multi-time-scale modeling for electric power demand forecasting: From short-term to medium-term horizon", *Electric Power Systems Research*, vol. 142, pp. 58-73, 2017. [doi](https://doi.org/https://doi.org/10.1016/j.epsr.2016.08.031)
[^t3-73]: S. Matrone, E. Ogliari, A. Nespoli, S. Leva, "Electric vehicle supply equipment day-ahead power forecast based on deep learning and the attention mechanism", *IEEE Transactions on Intelligent Transportation Systems*, vol. 25, pp. 9563-9571, 2024. [doi](https://doi.org/10.1109/TITS.2024.3391375)
[^t3-74]: Z. Yu, Z. Niu, W. Tang, Q. Wu, "Deep learning for daily peak load forecasting–a novel gated recurrent neural network combining dynamic time warping", *IEEE Access*, vol. 7, pp. 17184-17194, 2019. [doi](https://doi.org/10.1109/ACCESS.2019.2895604)
[^t3-75]: J. Lee, Y. Cho, "National-scale electricity peak load forecasting: Traditional, machine learning, or hybrid model?", *Energy*, vol. 239, pp. 122366, 2022. [doi](https://doi.org/10.1016/j.energy.2021.122366)
[^t3-76]: D. H. Kim, E. K. Lee, N. B. S. Qureshi, "Peak-load forecasting for small industries: A machine learning approach", *Sustainability*, vol. 12, pp. 6539, 2020. [doi](https://doi.org/10.3390/su12166539)
[^t3-77]: J. Zhu, et al., "Electric vehicle charging load forecasting: A comparative study of deep learning approaches", *Energies*, vol. 12, pp. 2692, 2019. [doi](https://doi.org/10.3390/en12142692)
[^t3-78]: J. Zhu, Z. Yang, Y. Guo, J. Zhang, H. Yang, "Short-term load forecasting for electric vehicle charging stations based on deep learning approaches", *Applied Sciences*, vol. 9, pp. 1723, 2019. [doi](https://doi.org/10.3390/app9091723)
[^t3-79]: L. Wen, K. Zhou, S. Yang, X. Lu, "Optimal load dispatch of community microgrid with deep learning based solar power and load forecasting", *Energy*, vol. 171, pp. 1053-1065, 2019. [doi](https://doi.org/https://doi.org/10.1016/j.energy.2019.01.075)
[^t3-80]: Y. Ozturk, D. Senthilkumar, S. Kumar, G. Lee, "An intelligent home energy management system to improve demand response", *IEEE Transactions on Smart Grid*, vol. 4, pp. 694-701, 2013. [doi](https://doi.org/10.1109/TSG.2012.2235088)
[^t3-81]: A. Nottrott, J. Kleissl, B. Washom, "Energy dispatch schedule optimization and cost benefit analysis for grid-connected, photovoltaic-battery storage systems", *Renewable Energy*, vol. 50, pp. 1036-1043, 2013. [doi](https://doi.org/10.1016/j.renene.2012.08.017)
[^t3-82]: A. Khotanzad, R. Afkhami-Rohani, "ANNSTLF - artificial neural network short-term load forecaster - generation three", *IEEE Transactions on Power Systems*, vol. 13, pp. 1413-1422, 1998. [doi](https://doi.org/10.1109/59.736275)
[^t3-83]: C. C. Hsu, C. Y. Chen, "Regional load forecasting in taiwan - applications of artificial neural networks", *Energy Conversion and Management*, vol. 44, pp. 1941 - 1949, 2003. [doi](https://doi.org/10.1016/S0196-8904%2802%2900225-X)
[^t3-84]: J. W. Taylor, "An evaluation of methods for very short-term load forecasting using minute-by-minute british data", *International Journal of Forecasting*, vol. 24, pp. 645-658, 2008. [doi](https://doi.org/10.1016/j.ijforecast.2008.07.007)
[^t3-85]: M. Wood, E. Ogliari, A. Nespoli, T. Simpkins, S. Leva, "Day ahead electric load forecast: A comprehensive LSTM-EMD methodology and several diverse case studies", *Forecasting*, vol. 5, pp. 297-314, 2023. [doi](https://doi.org/10.3390/forecast5010016)
[^t3-86]: J. Zhu, Z. Yang, Y. Chang, Y. Guo, K. Zhu, J. Zhang, "A novel LSTM based deep learning approach for multi-time scale electric vehicles charging load prediction", *2019 IEEE innovative smart grid technologies - asia (ISGT asia)*, pp. 3531-3536, 2019. [doi](https://doi.org/10.1109/ISGT-Asia.2019.8881655)
[^t3-87]: Q. Gao, others, "Charging load forecasting of electric vehicle based on monte carlo and deep learning", *2019 IEEE sustainable power and energy conference (iSPEC)*, pp. 1309-1314, 2019. [doi](https://doi.org/10.1109/iSPEC48194.2019.8975364)
[^t3-88]: B. Nepal, M. Yamaha, A. Yokoe, T. Yamaji, "Electricity load forecasting using clustering and ARIMA model for energy management in buildings", *Energy*, 2020. [doi](https://doi.org/10.1002/2475-8876.12135)
[^t3-89]: Y. H. Kareem, A. R. Majeed, "Monthly peak-load demand forecasting for sulaimany governorate using SARIMA.", *2006 IEEE/PES transmission & distribution conference and exposition: Latin america*, pp. 1-5, 2006. [doi](https://doi.org/10.1109/TDCLA.2006.311383)
[^t3-90]: A. E. Clements, A. S. Hurn, Z. Li, "Forecasting day-ahead electricity load using a multiple equation time series approach", *European Journal of Operational Research*, 2015. [doi](https://doi.org/10.1016/j.ejor.2015.12.030)
[^t3-91]: B. Yildiz, J. I. Bilbao, A. B. Sproul, "A review and analysis of regression and machine learning models on commercial building electricity load forecasting", *Renewable and Sustainable Energy Reviews*, 2019. [doi](https://doi.org/10.1016/j.rser.2017.02.023)
[^t3-92]: S. M. Awan, Z. A. Khan, M. Aslam, W. Mahmood, A. Ahsan, "Application of NARX based FFNN, SVR and ANN fitting models for long term industrial load forecasting and their comparison", *2012 IEEE international symposium on industrial electronics*, pp. 803-807, 2012. [doi](https://doi.org/10.1109/ISIE.2012.6237191)
[^t3-93]: J. Lee, Y. Cho, "National-scale electricity peak load forecasting: Traditional, machine learning, or hybrid model", *Energy*, 2021. [doi](https://doi.org/10.1016/j.energy.2021.122366)
[^t3-94]: M. Mansoor, F. Grimaccia, S. Leva, M. Mussetta, "Comparison of echo state network and feed-forward neural networks in electrical load forecasting for demand response programs", *Mathematics and Computers in Simulation*, vol. 184, pp. 282-293, 2021. [doi](https://doi.org/10.1016/j.matcom.2020.07.011)
[^t3-95]: D. Darwazeh, J. Duquette, B. Gunay, I. Wilton, S. Shillinglaw, "Review of peak load management strategies in commercial buildings", *Sustainable Cities and Society*, vol. 77, pp. 103493, 2022. [doi](https://doi.org/10.1016/j.scs.2021.103493)
[^t3-96]: A. V. Kychkin, G. C. Chasparis, "Feature and model selection for day-ahead electricity-load forecasting in residential buildings", *Energy and Buildings*, 2021. [doi](https://doi.org/10.1016/j.enbuild.2021.111200)
[^t3-97]: Y. Kim, H. g. Son, S. Kim, "Short term electricity load forecasting for institutional buildings", *Energy Reports*, 2019. [doi](https://doi.org/10.1016/j.egyr.2019.08.086)
[^t3-98]: D. H. Kim, E. K. Lee, N. B. S. Qureshi, "Peak-load forecasting for small industries: A machine learning approach", *Sustainability*, vol. 12, pp. 6539, 2020.
[^t3-99]: I. Zapirain, others, "Short-term electricity consumption forecasting with NARX, LSTM, and SVR for a single building: Small data set approach", *Applied Energy*, 2022. [doi](https://doi.org/10.1080/15567036.2022.2104410)
[^t3-100]: M. R. Kazemzadeh, A. Amjadian, T. Amraee, "A hybrid data mining driven algorithm for long term electric peak load and energy demand forecasting", *Energy*, 2020. [doi](https://doi.org/10.1016/j.energy.2020.117948)
[^t3-101]: T. Haida, S. Muto, "Regression based peak load forecasting using a transformation technique", *IEEE Transactions on Power Systems*, vol. 9, pp. 1788-1794, 1994. [doi](https://doi.org/10.1109/59.331433)
[^t3-102]: S. Giazitzis, M. Sakwa, E. Ogliari, S. Badha, F. Rosetti, "Tiny machine learning for li-ion battery state of health estimation", *2024 IEEE 22nd mediterranean electrotechnical conference (MELECON)*, pp. 1019-1024, 2024. [doi](https://doi.org/10.1109/MELECON56669.2024.10608784)
[^t3-103]: D. Pau, E. Ogliari, M. Sakwa, "Tiny machine learning for dynamic line rating of the overhead lines", *2024 IEEE 8th energy conference (ENERGYCON)*, pp. 1-6, 2024. [doi](https://doi.org/10.1109/ENERGYCON58629.2024.10488819)
[^t3-104]: N. Mughees, S. A. Mohsin, A. Mughees, A. Mughees, "Deep sequence to sequence bi-LSTM neural networks for day-ahead peak load forecasting", *Expert Systems with Applications*, vol. 175, pp. 114844, 2021. [doi](https://doi.org/10.1016/j.eswa.2021.114844)
[^t3-105]: O. Rubasinghe, X. Zhang, T. K. Chau, Y. H. Chow, T. Fernando, H. H. C. Iu, "A novel sequence to sequence data modelling based CNN-LSTM algorithm for three years ahead monthly peak load forecasting", *IEEE Transactions on Power Systems*, vol. 39, 2024. [doi](https://doi.org/10.1109/TPWRS.2023.3271325)
[^t3-106]: J. Liu, L. E. Brown, "Prediction of hour of coincident daily peak load", *2019 IEEE 2nd international conference on artificial intelligence and big data (ICAIBD)*, pp. 114844, 2019. [doi](https://doi.org/10.1109/ICAIBD.2019.8837012)
[^t3-107]: J. Brownlee, "A gentle introduction to SARIMA for time series forecasting in python", Online, 2019.
[^t3-108]: P. Norton, C. Christensen, E. Hancock, G. Barker, P. Reeves, "NREL/habitat for humanity zero energy home: A cold-climate case study for affordable zero energy homes", National Renewable Energy Laboratory (NREL), 2008.

# Microgrid Simulations and Testing

*PhD Thesis · Michael Wood · Politecnico di Milano · **Oct 2025***

> ..in theory there is no difference between theory and practice, while in practice there is?
>
> — *Benjamin Brewster , Yale Literary Magazine, 1882*

In this chapter the ELBA forecaster is put through experimental validation. This is done in a two-part process involving both (a) *in vitro* offline computer simulations and (b) *in vivo* online testing at the MG2Lab research microgrid, in grid-connected mode. The offline simulations complete a controlled experiment and compare the key performance indicator: operational cost of energy to the user. The online microgrid tests are a validation of the offline simulations.

## Experiment Methodology

The load forecast and optimal EMS are integrated and tested together to provide evidence of the forecast’s efficacy in practical terms: the user’s operational cost of electricity. This is not to say that statistical summary metrics like MAE are not useful, but as discussed in the [Value of Forecasting](#thesis-2-decision-maker/value-of-forecasting) section and [^t4-1] they don’t consider the decision maker or have inherent value. In fact these metrics may be better thought of as loss functions in model training, or a mathematical tool to measure the aggregate distance between two numerical series. For all but the most simple energy management algorithms, involving the EMS optimizer in model training would almost certainly be unreasonably slow and computationally expensive, if possible at all. So while it may be true that the properties of error metrics differ, such as MSE penalizing larger errors more than MAE, these dynamics should be considered as intermediate tools during model training and not as qualities that better represent the performance in a final energy management problem.

Rather, to confidently demonstrate a given method’s performance we perform a controlled A-B experiment. (A college friend of mine who is a professor of the Philosophy of Science at the University of Washington once told me that the scientific method doesn’t exist, giving as an example the large methodological differences between particle physicists and geophysicists. However, in practice control-variable or A-B testing seems to work quite well especially when the experiment can be repeated and is blind or double-blind.) The experiment is a fixed-period test of a load forecaster coupled with an EMS aiming to minimize the cost of energy to a user with electric loads and co-located solar PV and a storage battery. The controlled experiment is structured as such: a *do-nothing*, a benchmark variable, and one or more proposed method variables. In addition, a theoretical optimum experiment can be performed, but in simulation only.

- **Control: Do Nothing.** Also be called *business as usual*, this is the case where no decision variables are modified from zero, which for a storage battery means zero charge or discharge power. Note this is not a theoretical worst case because it’s very possible to take decisions which incur a *higher* cost of energy than do-nothing.

- **Variable (benchmark): Seasonal Persistence.** As suggested by Robert Hyndman (behind his strongly suggested error metric MASE) persistence and SP is a simple and non-trivial benchmark to beat in time series forecasting. Since a complete time series can be made from persistence, it can also be used with the same decision maker as the proposed forecast method, creating an excellent benchmark cost of energy.

- **Variable (benchmark, alt.): Heuristic Dispatch.** As a replacement or additional benchmark, one could use a different and simplified decision maker based on a heuristic method and no forecasting. In distributed energy management one common method is commonly called solar self-consumption: when the solar PV production is greater than load the battery is charged up to maximum SOC, when solar production is less than load the battery is discharged until minimum SOC. While simple and yet non-trivial to beat, heuristic benchmarks may not be easy to find for every energy management problem, for instance by adding controllable loads.

- **Variable: Proposed Method.** The proposed forecast is fed to the decision maker and the energy management problem is solved for the time period and parameters considered.

- **Theoretical Best: Perfect Forecast.** Optionally, and only in computer simulation or hardware-in-the-loop testing, the perfect foresight forecast can be fed to the decision maker. If the decision maker is guaranteed to find the global minimum, for example if the cost function is convex and continuously differentiable and the optimizer is correctly-defined linear program, then the result of this method is the theoretical minimum cost of energy. An advantage to knowing the theoretical minimum cost is that if any other method achieves a lower cost, then there is an experimental problem to debug.

The controlled experiment is most reliable when performed in *in vitro* offline simulations, with a single *in vivio* online hardware test as validation. This structure is necessary because the controlled experiment relies on being able to perfectly replicate the test conditions multiple times while changing only one aspect: the load forecaster. At the Politecnico di Milano MG2Lab all the test conditions can be perfectly replicated except one: solar energy production. Therefore the controlled experiment must be performed in offline simulations with online hardware test validation.

The MG2Lab is a research-oriented, multi-good microgrid laboratory which can operate electrically islanded from the local grid or in grid-connected mode. All the tests related to this research are performed while grid-connected, buying and selling power to the grid at will. The required components for the online tests related to this research are the following: electric load (hardware-in-the-loop simulated), solar PV production (75 kW DC) and inverters, battery energy storage (90 kWh) and bi-directional inverter, microgrid controller, and grid connection. All components are physical pieces of equipment, which could be used in a true commercial microgrid, except the hardware electric load simulator.

The electric load simulator device is referred to as the back-to-back (B2B) converter because it is a switch-mode rectifier DC-coupled to a switch-mode inverter, or two switch mode converters which constitute a *back-to-back converter*. The output of the inverter side is connected again to the grid. This arrangement allows for any arbitrary electric load, up to the maximum power of the B2B converter, to be used during research. This is a great advantage over using a programmable resistive-reactive load which would physically consume energy - instead the B2B appears to the microgrid to be a load but simply sends the energy back to the grid, minus conversion losses. The B2B converter’s programmability means any electric load time series data can be used in testing, such as an industrial plant or an EV charging station, after being linearly scaled to the B2B’s maximum power. The time resolution of the programmed load data can be as low as 1 second, and the power factor can be adjusted.

### Controlled Experiment of a Proposed Forecaster

Since the only test element which cannot be controlled at the MG2Lab is solar PV production, the order of tests must be as such, considering an online test of $D$ days beginning at time $t_0$ and ending at time $t_f$. In each test the load profile and all other equipment and parameters are identical, except solar.

1.  **Online** hardware test of **Proposed Forecaster** load forecaster begins at $t_0$ and stops at $t_f$, solar production time series during this period is saved for offline tests

    1.  Cost of energy calculated as $\rightarrow COE_{on,PM}$

2.  **Offline** simulations performed using solar production time series from $t_0$ to $t_f$

    1.  **Control** simulation, cost of energy $\rightarrow COE_{off,C}$

    2.  **Benchmark** simulation, cost of energy $\rightarrow COE_{off,B}$

    3.  **Proposed Forecaster** simulation, cost of energy $\rightarrow COE_{off,PM}$

    4.  **Perfect** simulation, cost of energy $\rightarrow COE_{off,P}$

3.  Compare each offline cost of energy ($COE_{off,x}$) to determine how well the Proposed Forecaster performed over Control, Benchmark, and confirm it performed worse than Perfect

4.  Validate offline tests by comparing the offline $COE_{off,PM}$ to online $COE_{on,PHANNM}$

Ultimately, this controlled experiment can have any number of variables, where above the only variable is the load forecaster. In addition there is often explanatory power in simulating a second variable: solar forecaster. This is because the EMS ultimately acts upon the forecasted net load, or load less solar production. This could be considered a choice in the design of the EMS optimizer, but it is a choice that follows naturally from the physical interpretation: for a given time step a small decrease in load is indistinguishable from a small increase in solar production, regarding the results we care about such as cost of energy.

If the EMS acts upon net load, and the forecast of net load has uncertainty due to both the load forecast error and the solar forecast error, then we cannot immediately be sure whether an imperfect decision by the EMS was due to a load forecast error or a solar forecast error. For this reason we can perform offline simulations using the same online true solar production time series, but varying (a) the load forecaster (Benchmark, Proposed Forecaster, Perfect) or (b) the solar forecaster (Status Quo Forecaster, Perfect). When the solar forecast is perfect we know that any imperfect decisions by the EMS are attributable only to the load forecast error, and vice-versa.

This methodology is implemented in [^t4-2] with LSTM-EMD forecaster method from [^t4-3], and again later with the improved **ELBA** forecaster. The following sections are related only to the latter forecaster.

## Case Study

To ensure good generalization of results the ELBA forecaster was developed simultaneously on three different load data sets: the commercial case from the [LSTM-EMD Day-Ahead Load Forecast](#thesis-3-making-better-forecasts-elba/lstm-emd-day-ahead-load-forecast) section [^t4-3], and the residential and industrial cases from the [Peak Load Forecasting](#thesis-3-making-better-forecasts-elba/peak-load-forecasting) section [^t4-4] except forecasting each future timestep and not merely the peak value and hour. The industrial data set was chosen because of the complex dual-seasonality and plausible applicability: with record-high day-ahead market prices industrial plants in Italy will have both the motivation and possibly the investment resources to install solar PV and battery storage.

**Table 4.1.** Online Microgrid Test Configuration Summary

|  | **Load** | **Solar PV** |
| --- | --- | --- |
| Source | Industrial Plant [^t4-4] | MG2Lab PV Array |
|  | (scaled to 25 kW max) | & 2 (52.8 kW-dc) |
| Source Period | 2019-9-16 0:00 to | 2025-5-9 0:00 to |
|  | -9-20 23:59 (These dates represent the actual period when measurements were taken from the primary industrial plant, for the online test the data are programmed into the B2B converter and the timestamps are relabelled to match the real passage of time while solar PV data is collected.) | -5-13 23:59 |
| EMS | MG2Lab | MG2Lab |
| Storage | 70 kWh | 70 kWh |
| Microgrid mode | Grid connected | Grid connected |
| Forecaster | ELBA | PHANN |
| Update Interval | 1 h | 12 h |
| Forecast Horizon | 24 h | 5 d |
| Optimizer | MILP | MILP |
| Optimizer Horizon | 24 h | 24 h |
| Cost of Energy | Italy National Unified Price | n/a |

The test configuration is summarized in Table 4.1. The load data characteristics are in Table 3.8 while the weekly profile is represented by confidence intervals and the central tendencies in Figure 3.13. In this plot the weekly seasonality is clear, in addition to a daily seasonality only present on weekends, and a sub-daily seasonality on weekdays likely representing three work shifts. These visible patterns are yet complex to isolate and extrapolate with traditional methods like Holt-Winters time series decomposition and SARIMA. Therefore the data is a challenging and relevant test case for ELBA.

Training and cross-validation is performed on the first 90% of chronological data, while the last 10% is reserved for the offline and online tests. The offline simulations are performed with the exact same load and solar data used in the online microgrid test.

The forecast structure is rolling horizon, 24-hour ahead, repeated every hour. For example at 0:00 on Friday May 9, 2025, the ELBA method forecasted the probability distribution of load power (the hourly average) for hour 0:00, 1:00, 2:00, up to 23:00. At 1:00 ELBA forecasted the load probability for hour 1:00, 2:00, 3:00, up to 0:00 on Saturday May 10.

The key performance indicator is the operational cost of energy for the test period. While importing from the grid, the import power in each hour is multiplied by the corresponding buy price in each hour, and the sum for all hours is the total energy expense. While exporting to the grid, the export power in each hour is multiplied by the corresponding sell price for each hour, and the sum for all hours is the total energy revenue. The sum of total expense and revenue is the total cost of energy.

## Results

The online microgrid test is performed first in order to collect the solar production data required by the offline simulations. However here the order is reversed simply because that the offline tests produce the bulk of the findings, whereas the online test validates them.

### Offline Simulations

The offline simulation results indicate good performance, with a skill of 34% relative to the benchmark EMS of 7-day persistence (load forecast) and PHANN (solar forecast) and the perfect solar forecast case. In absolute terms this related to a cost of energy of €279.45, and a savings of €1.56 compared to €5.55 of savings for the perfect forecast case. Although this difference is small for both the ELBA and perfect forecasters, the test period is only performed over a few days and based on the test configuration and cost of energy this result is expected. These results are summarized in Tables 4.2 and 4.3.

**Table 4.2.** Skill on Cost of Energy Basis (Offline Simulation Tests)

| **Load Forecast** | **Solar Forecast** |  |
| --- | --- | --- |
|  | PHANN | Perfect |
| Persistence (7d) | 0% | 49% |
| ELBA | 34% | 100% |
| Perfect | 41% | 85% |

**Table 4.3.** Cost of Energy \[€\] (Offline Simulation Tests)

| **Load Forecast** | **Solar Forecast** |  |
| --- | --- | --- |
|  | PHANN | Perfect |
| Persistence (7d) | 281.01 | 278.28 |
| ELBA | 279.45 | 275.46 |
| Perfect | 279.06 | 276.32 |

As discussed in the controlled experiment methodology, with multiple forecasters contributing to errors in the net load, it may be difficult to understand which forecaster is responsible for what percentage of the lost savings relative to the perfect forecasts. By simulating a perfect load forecast, we can see that the skill increases +7% to 41%. Whereas the change while changing to a perfect solar forecast is +15%. This is a good indication that the load forecast brought the EMS relatively closer to perfect operation, although by a small amount.

However, the perfect-load and perfect-solar forecast case should be the lowest cost of energy, not the ELBA-load and perfect-solar forecast. However this represents such a small relative difference compared to the absolute sums, 0.3%, that is is not statistically significant and likely caused by noise.

![Example rolling horizon forecast where ELBA (“Bayes) improves upon persistence (“Persist) and LSTM (“Pred)](img/blog/thesis/ch4/forecasts.png)
**Figure 4.1.** Example rolling horizon forecast where ELBA (“Bayes") improves upon persistence (“Persist") and LSTM (“Pred")

In Figure 4.1 an example set of forecasts is shown for a Monday: persistence (“Persist"), LSTM-EMD without Bayes (“Pred"), and the full ELBA method (“Bayes"). While none of the methods capture the high ramp rate of the true load (“Load") before 6:00, the LSTM-EMD finds the general trend of the day and night while the ELBA method generally corrects the LSTM-EMD down closer to the true load profile, as expected considering that the forecast skill in this plot is 56.2% (MAE basis).

### Online Microgrid Tests

The online microgrid test was marked by twenty non-contiguous days without any technical system faults and a mix of weekday and weekend load days, and low, moderate, and high solar production days. This is helpful in gaining confidence in the results, since the online test days include both the extreme minimum and maximum of net load as well as several median net load days. Recall from Table 4.1 that the online test used the ELBA load forecaster and PHANN solar PV forecaster.

**Table 4.4.** Cost of energy comparison of online forecasters ELBA (load) and PHANN (solar) with offline persistence (load) and perfect (solar) forecasters

|  |  | **Cost of Energy \[€\]** |  |  |
| --- | --- | --- | --- | --- |
| **Date** | **Solar Forecaster** | **Load Forecaster** |  |  |
|  |  | ELBA Online | Persist Offline | ELBA vs Persist |
| **May 9-13** | PHANN Online | 279.88 | 281.01 | 0.40% |
|  | Perfect Offline | 275.46 | 278.26 | 1.00% |
| **Jul 12-14** | PHANN Online | 80.87 | 81.96 | 1.33% |
|  | Perfect Offline | 78.46 | 78.94 | 0.61% |
| **Jul 26-29** | PHANN Online | 142.70 | 143.07 | 0.26% |
|  | Perfect Offline | 140.19 | 140.21 | 0.01% |
| **Jul 31 - Aug 2** | PHANN Online | 94.82 | 94.81 | -0.01% |
|  | Perfect Offline | 95.51 | 95.50 | -0.01% |
| **Sep 5-14** | PHANN Online | 472.16 | 474.24 | 0.44% |
|  | Perfect Offline | 466.46 | 469.02 | 0.55% |
| **All (25 days)** | PHANN Online | 1070.43 | 1075.09 | 0.43% |
|  | Perfect Offline | 1056.08 | 1061.93 | 0.55% |

The Table 4.4 shows a mix of online and offline results, since the true online test can only be performed once for a given period. The comparison perfect and persistence forecast results are achieved in offline simulations. A strong finding is that for the whole period the **online** ELBA-PHANN results differ from the **offline** ELBA-PHANN results during the validation period of May 9-13 by only €0.43, which is excellent agreement and strongly validates the experiment methodology. The small remaining discrepancy is likely due to differences between true battery inefficiencies relative to modeled, and some action from the online EMS second layer which modifies battery power to balance SOC between multiple parallel battery racks.

![Online Microgrid Test Dispatch Plot: Current Sinks Are Solid Lines, Sources Areas, SOC is a Dashed Line](img/blog/thesis/ch4/dispatch-stacked-plot.png)
**Figure 4.2.** Online Microgrid Test Dispatch Plot: Current Sinks Are Solid Lines, Sources Areas, SOC is a Dashed Line

A close look at Fig 4.2 reveals some of the behavior we expect to see from the EMS. The battery charges (light blue line) off solar energy in excess of load (purple line) because the value of energy exported to the grid is much less than value of energy self consumed, due to the large difference in the buy and sell price of the Italian National Unified Price. Furthermore the battery almost always discharges in the evening after solar decreases below load because prices are typically much higher then. Also the battery correctly ranges between its minimum (10%) and maximum (90%) SOC, doing otherwise would be a sign of less than optimal behavior because more of the battery could have been used to arbitrage more energy.

However some possible mistakes are evident from the EMS, caused by errors in the load forecast, solar forecast, or both. In the afternoons of May 10 and 11 a substantial amount of solar is exported to the grid, and some on the morning of May 12. And importantly on May 12 the battery didn’t quite reach maximum SOC, suggesting it probably should have charged more off the extra solar production in the morning.

## References

[^t4-1]: M. Wood, E. Ogliari, S. Leva, "The value of forecasting: The effect of building load forecast errors on the performance of an optimal energy management system", *2024 IEEE 8th forum on research and technologies for society and industry innovation (RTSI)*, pp. 42-47, 2024.
[^t4-2]: G. Manzolini, et al., "Impact of PV and EV forecasting in the operation of a microgrid", *Forecasting*, vol. 6, pp. 591-615, 2024. [doi](https://doi.org/10.3390/forecast6030032)
[^t4-3]: M. Wood, E. Ogliari, A. Nespoli, T. Simpkins, S. Leva, "Day ahead electric load forecast: A comprehensive LSTM-EMD methodology and several diverse case studies", *Forecasting*, vol. 5, pp. 297-314, 2023.
[^t4-4]: M. Wood, E. Ogliari, S. Leva, "Peak shaving with bifacial solar PV: Simulated storage battery dispatch for electric vehicle charging", *2024 IEEE international conference on environment and electrical engineering and 2024 IEEE industrial and commercial power systems europe (EEEIC i&CPS europe)*, pp. 1-6, 2024. [doi](https://doi.org/10.1109/EEEIC/ICPSEurope61470.2024.10751488)

# Thesis Conclusions

*PhD Thesis · Michael Wood · Politecnico di Milano · **Oct 2025***

muGrid Analytics, with its core competency in the cost-effective design and operation of behind-the-meter distributed and renewable energy resources, sponsored this research with the research objective of identifying or developing, using the most effective tools in modern computational intelligence, a high performance and robust building-scale electric load forecaster to be used in behind-the-meter, optimized renewable energy management. After thoroughly studying the decision maker which will act upon the forecasted values and an expansive literature review, a novel method ELBA was developed: EMD-LSTM with Bayesian inference and Attention. The method is ensemble-ready, and when used with a novel forecast called MSP, ELBA achieved a forecast skill of 40.7% over a benchmark of SP, with 96% of forecasted days having a positive skill (error less than the benchmark). The EMD-LSTM portion was tested on several large datasets in offline simulations. The full ELBA method was validated with online microgrid operation, resulting in a final energy cost matching to within 0.15% of the simulated value. The following are a summary of the findings of this research.

**Findings Summary.**

1.  The most successful methods evaluated here, each with tradeoffs of performance and complexity, are: ELBA (developed in this research), AutoTS, SARIMAX, and MSP (developed in this research)

2.  There is a substantial, but incomplete, academic state of the art regarding building-scale electric load forecasting, though comparing or finding adequate methods is often difficult due to different evaluation methods and forecast structures

3.  Some less successful methods evaluated here, though possibly with some explanatory power as part of an ensemble, are: NP (non-seasonal), exponential smoothing, XGBoost, TimesFM

4.  There is a strong relationship between a forecaster’s distribution of errors and its performance within a decision maker, which is to say that effective load forecasters should be built or tuned specifically for a certain EMS cost function or optimizer

5.  Large AI models, such as large language models and their derivatives, so far do not have a theoretical or consistent experimental advantage over existing methods, but with the rapid pace of innovation these approaches should be monitored regularly for improvement, and may even merit development directly as certain algorithms become much more cost-effective to train

In the following paragraphs each of the above findings will be further examined.

## Academic State of the Art

For decades the primary need for electric load forecasts was planning transmission and distribution systems, anticipating long-term load growth, and managing acute load events such as heat wave air conditioning peaks. This meant that forecasting was performed at a very large spatial scale, ranging approximately from cities to international connected grids, and at time horizons of months to decades. So for many years forecasting electric load was synonymous with forecasting an entire network, usually at no less than daily time resolution, although maybe concerning the daily peak value and hour. Traditional load forecasting methods were Box-Jenkins or ARIMA, exponential smoothing, quartile regression, and later on SVR, and exogenous environmental and econometric regressors were typically used.

More recently, with the integration of substantial distributed renewable energy, more actively managed distribution grids, prosumer and aggregated flexibility schemes, the academic involvement in load forecasting has included more building-scale, minutely to hourly time interval, and 15-minute to several-day time horizon. The change in scale is important because with fewer individual loads over a small geographic area the time series tends to be more stochastic, with time- and seasonally-varying dependencies on exogenous variables like temperature. The change in timescale is important because 15-minute-horizon nowcasting requires automatic data processing, reliable sources of exogenous features, and fast model run times. Combined with the modern era of ML and neural networks, the state of the art has shifted dramatically toward a wide variety of recurrent and deep neural networks (ANN, RNN, LSTM, GRU, transformers), graph- or tree-based methods (XGBoost, LiteGBM), decomposition or dimensionality reduction approaches (principle component analysis, SVR), genetic and evolutionary methods (particle swarm optimization, simulated annealing), physics-informed neural networks, and ensembles of all the above.

Early success in ML in dimensionality reduction (especially in image processing and web search, Google’s original search engine was based on Support Vector Regression) drove an exiting new era in ML methods. Individual works would often find a new competitive method, but forecasting competitions and meta-analyses often showed that complex ML was often only a marginal improvement over traditional methods, if at all. There may, however, be some consensus that for individual models one of the top traditional methods is exponential smoothing (with some difficulty integrating exogenous regressors), and one of the top modern methods is LSTM (with some difficulty training large models without overfitting).

## Successful Methods

The MSP variation of persistence (developed in this research) is proposed as a new “elevated baseline," not to compare against other forecasters in the literature, but for practitioners to determine if investing in more complex methods could be fruitful. Along with tools like autocorrelation, time series decomposition, regression analysis, and fast automated forecasting (SARIMAX especially) it helps answer the question “does this time series have any hidden, explanatory patterns besides one or two seasonalities and some noise?” If the answer is yes, MSP is then again useful as feature to help more complex models find and extrapolate those patterns. Note that the concepts in MSP do already exist elsewhere, just not in one self-contained method. For example in AutoTS factory worker shifts or holidays on a known and reliable schedule can be included as “high confidence regressors.”

The ARIMA-derivative SARIMAX method has performed well and even occasionally outperformed different LSTM-based methods on load forecasting problems, especially when data is scarce such as in the peak load forecast of the [Peak Load Forecasting](#thesis-3-making-better-forecasts-elba/peak-load-forecasting) section. That example is data scarce despite having years of measurements because by only ever forecasting the peak value or hour of a day, a dataset of 8760 hours is reduced to 365 separate targets on which the model parameters can be fit. This is also somewhat true if a forecast is explicitly only to ever be updated once a day, for instance midnight. By comparison an hourly-updated rolling horizon forecaster has a wider variety of patterns to learn, but 24 times as many training opportunities to do it on. Therefore, SARIMAX should be considered in these data-limiting scenarios, when computational efficiency is required, or as another elevated baseline to determine if more complex models could have additional benefit. Note that SARIMAX isn’t capable of separately handling multiple seasonalities, and load data often has both daily and weekly patterns. In this case choose the seasonal lag parameter to be the larger of the two seasonalities – weekly in this example.

Despite the name, AutoTS is a forecasting method that requires substantial time configuring and tuning, but the documentation is quite good, and the knowledge required is more related to general software than statistics or data science. Unfortunately, due to the fully automated nature of AutoTS, building a fair A-B experiment with AutoTS and any other method has been difficult, but with some statistical assumptions the performance results are initially promising. The non-performance drawback to AutoTS is the lack of customization, the high rate at which various model-training libraries fail, and the complex software environment required to put a trained AutoTS forecaster into production. The solution here would likely be to use AutoTS as only as a development tool, then either reverse-engineer or build-from-scratch the algorithm developed by AutoTS. Since this is largely a software implementation task it was not pursued in the course of this research.

The ELBA method (developed in this research) combines many of the best performing methods in forecasting to generally achieve the best results of any model tested. In addition, it contains a Bayesian inference ensemble framework, so if another forecaster comes close in performance it can simply be integrated in the ensemble, potentially increasing the overall effectiveness compared to any one method. With the EMD pre-processing step, analogous to the fast Fourier transform, the endogenous time series is decomposed into several summative components roughly representing different time periods like sub-daily, daily, and weekly. This is a powerful first step, relieving a substantial computational burden off the LSTM-Attention model, which both reduces the dimensionality of the input sequence into the hidden state and transmits the full cell state to the next layer for processing. Here the attention mechanism is believed to be useful to reinforce the most useful parameters, similar to early GPT models. Lastly the Bayesian inference functions similarly to a Kalman filter but with an interpretation of the prior built on grouping all historical measurements by hour-of-week. Forecasters which aren’t naturally probabilistic also benefit from this method, building the likelihood by grouping all historical errors by hour-of-week. In practice the method is very effective, especially as an ensemble with MSP and 1-3 separate EMD-LSTM-Attention models. Lastly, this method seems to completely solve the problem of the “errant forecaster," where for unknown reasons an LSTM or SARIMAX model will produce wildly low or high values for a short period and then return to normal, because the Bayesian inference always grounds new estimations to the prior. Note this method, and many others, depends on good stationarity of the dataset.

## Less Successful Methods

As useful guidance to any future researchers or practitioners, I will publish here a few methods that did not produce good results, despite substantial efforts in some cases.

Naive persistence, or simply predicting any future time step with the last known measurement, performs quite poorly on seasonal data and isn’t necessary if the seasonality can be quickly discovered. Electric load is often driven by human behavior or schedules, and therefore often has some combination of daily, weekly, and annual seasonality. Depending on the horizon of the load forecast, simply choosing the SP lag to be one of those three values should yield a much lower error than NP.

Exponential smoothing is highly regarded in the field of forecasting, especially in econometrics where perhaps there is less tolerance for complex yet marginal methods. Fairly often after training a complex LSTM for days the loss metric is satisfactory, but the shape of the output appears to be a smoothed version of SP. Yet after quite some time on a few different datasets, I didn’t see exponential smoothing consistently beat SP. While this could be implementation error, it often appeared that exponential smoothing was committing the largest errors on the transitions between daily and weekly patterns, and therefore was suffering from the multiple seasonality problem similar to SARIMAX. Note that the moving average in SARIMAX has a similar low-pass filter effect as exponential smoothing. Lastly it’s interesting that AutoTS never produced a winning single model or ensemble with exponential smoothing.

A graph-based model that is very well regarded for its performance and simplicity is XGBoost. Similar to exponential smoothing, I consistently found that XGBoost wasn’t learning the multiple seasonalities. This however may have been a difficult application because, similar to SARIMAX, XGBoost only produces one forecasted value per forward pass. To produce 24 forecasted day-ahead hourly load values, these models must recursively act on both historical measurements and forecasted values. In many cases this means that small errors explode, except that SARIMAX has specific components to prevent this.

Lastly TimesFM, the 200M parameter pre-trained Google transformer-decoder, never produced more than a mean value forecast similar to NP. In this case implementation error is more likely, but on a synthetic data series of two summed sine waves TimesFM similarly as in the original publication [^t5-1]. Since my original effort, the authors have released a version 2.0 of the model with open weights which makes it more attractive for research. An advantage of TimesFM is that it takes almost the opposite approach of AutoTS, so once the researcher has the model in-hand there are no limitations around testing or using it.

## Forecaster-EMS Relationship

A major learning during this research is that the forecaster should be developed specifically for a down stream decision maker. In fact, the specific optimizer and cost function can make a large difference. In the [Value of Forecasting](#thesis-2-decision-maker/value-of-forecasting) section this relationship is explored, challenging the common wisdom that randomly distributed errors is preferable – such a forecast achieved a cost of energy performance (skill score) of only 53% compared to persistence which achieved 70%. This is likely because the tariff, and therefore the cost function of the optimizer, contained a moderately high price on monthly peak demand and the randomly-distributed errors consistently missed the peaks relative to persistence. When the peak demand price is set to zero the randomly distributed error forecast jumps to 79% performance relative to 92% for persistence, halving the gap between the two.

At minimum this shows that part of the development cycle of a forecaster should be testing in a simulated EMS, as was done extensively in this work. However, we would prefer even more to have a direct feedback cycle between the success of the EMS given a certain forecast, and the parameters or hyperparameters than can change the forecast. In the current implementations of EMS optimizer (Pyomo) and forecaster (TensorFlow) at the MG2Lab this would be impossible to do directly. The situation is analogous for muGrid. However, one shortcut implemented here is a custom loss function: rather than training a model to minimize the MSE evenly across all time steps, TensorFlow weights MSE much higher during time steps where the optimizer requires higher accuracy. Custom weighted MSE functions were implemented with the weights proportional to prices and with weights proportional to the statistical mean load for the given hour-of-week. For the MG2Lab EMS the former method was successful.

A final method not yet implemented would involve using the simulated EMS to calculate the cost of energy "regret" (distance from the current forecast’s effectuated cost of energy and the perfect forecast’s cost of energy) to drive model selection in a Hyperband tournament-style approach or a genetic algorithm. This is a good next step for future work.

## Large AI Models

Much of the literature review, coursework, and model development for this research occurred just before and during the initial success of GPT-2.5, and later -3 and 3.5. At this time the academic world was learning about the language tokenization employed by the GPT engines, and many researchers were concluding that this form of dimensionality reduction had limited applicability to language and small amounts of reasoning. Many were likely surprised when GPT and other LLMs began scoring very high on reasoning and logic tests, and integrating multimedia information such as text within generated images. For these reasons the forecasting research and literature, both from academic and industry sources, didn’t immediate explode with forecasting LLMs.

Now in 2025 LLM-derived or inspired forecasting models are emerging with new *patches* in place of language tokens for managing purely numerical patterns and somewhat different architectures. The results are mixed, and a few influential works have particularly challenged the effectiveness of the multi-billion parameter models, such as in [^t5-2] where authors show that the LLM engine can be replaced with a simple attention mechanism to achieve the same or better results.

For science and for curiosity, the 200 million parameter TimesFM v1 model was downloaded and the zero shot results evaluated. The model failed completely to predict the periodicity of a commercial building load profile, but maybe found the trend. Implementation error is possible but not extremely likely since the model correctly predicted a simple synthetic data series of two summed sine waves. Instead, it is plausible that TimesFM and other LLM-inspired models will have some selectively good results, but will continue to be outperformed by traditional and ML methods with decades of battle hardening, for now.

## Future Work

Considering the findings in this research the promising next directions are related to:

1.  Continuing to develop the ELBA methodology by experimenting with new custom loss functions

2.  Expand the ELBA ensemble by adding models and possibly using a genetic algorithm for model selection

3.  Continuing to work with AutoTS, which has shown promising results but is not easy to compare to other forecasting methods, and possibly also TimesFM, which hasn’t shown promising results but benefited from a v2 update in Dec 2024 which includes open weights

4.  If AutoTS is not immediately useful, automate more of the forecast building pipeline and test datasets for more rapid, large-scale optimization and deployment

## References

[^t5-1]: A. Das, W. Kong, R. Sen, Y. Zhou, "A decoder-only foundation model for time-series forecasting", *Forty-first international conference on machine learning*, 2024.
[^t5-2]: M. Tan, M. A. Merrill, V. Gupta, T. Althoff, T. Hartvigsen, "Are language models actually useful for time series forecasting?", *Advances in neural information processing systems*, 2024. [link](https://openreview.net/forum?id=DV15UbHCY1)

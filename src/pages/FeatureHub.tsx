import '../styles/FeatureHub.css'
import { useState } from 'react'
import { api, errorMessage } from '../api/client'
import { useAuth } from '../auth/AuthContext'

type RecordItem = Record<string, unknown> & {
  id?: string
  createdAt?: string
}

type MealResult = {
  recommendations: {
    dish: string
    estimatedPrice: number
    diet: string
    reason: string
  }[]
  disclaimer: string
}

type Quote = {
  subtotal: number
  deliveryFee: number
  platformFee: number
  tax: number
  discount: number
  total: number
  restaurantNetBeforeRestaurantTaxes: number
  currency: string
}

type Forecast = {
  baselineDailyOrders: number
  trendPercent: number
  forecastTomorrow: number
  suggestedPrepBuffer: number
  model: string
  disclaimer: string
}

const featureTypes = [
  {
    key: 'food-rescue',
    title: 'Food Rescue',
    desc: 'List surplus meals for discounted pickup or donation.',
    action: 'Create listing',
  },
  {
    key: 'group-orders',
    title: 'Group & Corporate Orders',
    desc: 'Create a shared team order, set a budget and delivery time.',
    action: 'Create group order',
  },
  {
    key: 'restaurant-insights',
    title: 'Restaurant Business Assistant',
    desc: 'Store sales context and get a quick demand estimate.',
    action: 'Save sales snapshot',
  },
  {
    key: 'delivery-plans',
    title: 'Delivery Optimization',
    desc: 'Save a delivery batch and run nearest-first planning.',
    action: 'Save delivery batch',
  },
]

export const FeatureHub = () => {
  const { user } = useAuth()
  const [budget, setBudget] = useState('400')
  const [diet, setDiet] = useState('any')
  const [mood, setMood] = useState('balanced')
  const [meal, setMeal] = useState<MealResult | null>(null)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [subtotal, setSubtotal] = useState('500')
  const [discount, setDiscount] = useState('50')
  const [forecast, setForecast] = useState<Forecast | null>(null)
  const [sales, setSales] = useState('18,20,23,19,26,24,28')
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('food-rescue')
  const [records, setRecords] = useState<RecordItem[]>([])
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (task: () => Promise<void>) => {
    setBusy(true)
    setError('')
    setNotice('')

    try {
      await task()
    } catch (cause) {
      setError(errorMessage(cause))
    } finally {
      setBusy(false)
    }
  }

  const loadRecords = (type = category) =>
    run(async () => {
      const response = await api.get<RecordItem[]>(`/api/features/${type}`)
      setRecords(response.data)
      setNotice(`${response.data.length} saved record(s) loaded.`)
    })

  const recommend = () =>
    run(async () => {
      const response = await api.post<MealResult>(
        '/api/features/meal-planner/recommend',
        { budget: Number(budget), diet, mood },
      )
      setMeal(response.data)
    })

  const calculateQuote = () =>
    run(async () => {
      const response = await api.post<Quote>('/api/features/pricing/quote', {
        subtotal: Number(subtotal),
        deliveryFee: 35,
        platformFee: 5,
        tax: Number(subtotal) * 0.05,
        discount: Number(discount),
      })
      setQuote(response.data)
    })

  const calculateForecast = () =>
    run(async () => {
      const response = await api.post<Forecast>(
        '/api/features/analytics/forecast',
        {
          dailySales: sales.split(',').map(Number).filter(Number.isFinite),
          trendPercent: 8,
        },
      )
      setForecast(response.data)
    })

  const saveRecord = () =>
    run(async () => {
      const response = await api.post<RecordItem>(
        `/api/features/${category}`,
        {
          title,
          description,
          amount: Number(amount || 0),
          status: category === 'food-rescue' ? 'AVAILABLE' : 'OPEN',
          ownerId: user?.email,
          createdByRole: user?.role,
        },
      )
      setRecords([response.data, ...records])
      setTitle('')
      setDescription('')
      setAmount('')
      setNotice('Saved successfully to Feature Service.')
    })

  const optimizeSampleBatch = () =>
    run(async () => {
      const response = await api.post('/api/features/delivery/optimize', {
        orders: [
          { orderId: 'QB-101', distanceKm: 2.1, readyInMinutes: 5 },
          { orderId: 'QB-102', distanceKm: 1.2, readyInMinutes: 8 },
          { orderId: 'QB-103', distanceKm: 4.4, readyInMinutes: 0 },
        ],
      })
      setNotice(JSON.stringify(response.data))
    })

  const availableFeatures = featureTypes.filter(
    (feature) =>
      feature.key === 'food-rescue' ||
      feature.key === 'group-orders' ||
      (feature.key === 'restaurant-insights' &&
        ['RESTAURANT_OWNER', 'ADMIN'].includes(user?.role ?? '')) ||
      (feature.key === 'delivery-plans' &&
        ['DELIVERY_PARTNER', 'ADMIN'].includes(user?.role ?? '')),
  )

  return (
    <div className="featurehub-utility-1">
      <section className="featurehub-utility-2">
        <p className="featurehub-utility-3">
          QuickChaat Innovation Hub
        </p>
        <h1 className="featurehub-utility-4">
          Food, smarter. Waste less. Deliver better.
        </h1>
        <p className="featurehub-utility-5">
          New tools for customers, restaurant owners, delivery partners and
          operations admins — alongside your existing account and OAuth login.
        </p>
        <p className="featurehub-utility-6">
          Signed in as {user?.fullName} · {user?.role}
        </p>
      </section>

      {error && (
        <div
          role="alert"
          className="featurehub-utility-7"
        >
          {error}
        </div>
      )}
      {notice && (
        <div className="featurehub-utility-8">
          {notice}
        </div>
      )}

      <section className="featurehub-utility-9">
        <article className="featurehub-utility-10">
          <h2 className="featurehub-utility-11">AI Smart Meal Planner</h2>
          <p className="featurehub-utility-12">
            Get budget and preference-aware meal suggestions.
          </p>

          <div className="featurehub-utility-13">
            <label className="featurehub-utility-14">
              Budget (₹)
              <input
                className="field featurehub-utility-15"
                value={budget}
                onChange={(event) => setBudget(event.target.value)}
                type="number"
                min="1"
              />
            </label>
            <label className="featurehub-utility-14">
              Diet
              <select
                className="field featurehub-utility-15"
                value={diet}
                onChange={(event) => setDiet(event.target.value)}
              >
                <option value="any">Any</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="non-vegetarian">Non-vegetarian</option>
              </select>
            </label>
            <label className="featurehub-utility-14">
              Mood
              <select
                className="field featurehub-utility-15"
                value={mood}
                onChange={(event) => setMood(event.target.value)}
              >
                <option value="balanced">Balanced</option>
                <option value="comfort">Comfort food</option>
                <option value="protein">High protein</option>
                <option value="light">Light</option>
              </select>
            </label>
          </div>

          <button
            className="btn-primary featurehub-utility-16"
            disabled={busy}
            onClick={recommend}
          >
            Suggest meals
          </button>

          {meal && (
            <div className="featurehub-utility-17">
              {meal.recommendations.map((recommendation, index) => (
                <div key={index} className="featurehub-utility-18">
                  <div className="featurehub-utility-19">
                    <span>{recommendation.dish}</span>
                    <span>₹{recommendation.estimatedPrice}</span>
                  </div>
                  <p className="featurehub-utility-20">
                    {recommendation.diet} · {recommendation.reason}
                  </p>
                </div>
              ))}
              <p className="featurehub-utility-21">{meal.disclaimer}</p>
            </div>
          )}
        </article>

        <article className="featurehub-utility-10">
          <h2 className="featurehub-utility-11">Transparent Pricing</h2>
          <p className="featurehub-utility-12">
            Break down customer charges and restaurant payout estimate.
          </p>

          <div className="featurehub-utility-22">
            <label className="featurehub-utility-14">
              Food subtotal (₹)
              <input
                className="field featurehub-utility-15"
                type="number"
                value={subtotal}
                onChange={(event) => setSubtotal(event.target.value)}
              />
            </label>
            <label className="featurehub-utility-14">
              Discount (₹)
              <input
                className="field featurehub-utility-15"
                type="number"
                value={discount}
                onChange={(event) => setDiscount(event.target.value)}
              />
            </label>
          </div>
          <button
            className="btn-primary featurehub-utility-16"
            disabled={busy}
            onClick={calculateQuote}
          >
            Calculate checkout quote
          </button>

          {quote && (
            <div className="featurehub-utility-23">
              <p>Food: ₹{quote.subtotal.toFixed(2)}</p>
              <p>
                Delivery: ₹{quote.deliveryFee.toFixed(2)} · Platform: ₹
                {quote.platformFee.toFixed(2)}
              </p>
              <p>
                Tax: ₹{quote.tax.toFixed(2)} · Discount: −₹
                {quote.discount.toFixed(2)}
              </p>
              <p className="featurehub-utility-24">
                Total: ₹{quote.total.toFixed(2)}
              </p>
              <p className="featurehub-utility-21">
                Restaurant net estimate before restaurant-side taxes: ₹
                {quote.restaurantNetBeforeRestaurantTaxes.toFixed(2)}
              </p>
            </div>
          )}
        </article>

        <article className="featurehub-utility-10">
          <h2 className="featurehub-utility-11">Restaurant Demand Assistant</h2>
          <p className="featurehub-utility-12">
            Estimate tomorrow&apos;s order volume from recent daily sales.
          </p>
          <label className="featurehub-utility-25">
            Daily orders, comma-separated
            <input
              className="field featurehub-utility-15"
              value={sales}
              onChange={(event) => setSales(event.target.value)}
            />
          </label>
          <button
            className="btn-primary featurehub-utility-16"
            disabled={
              busy ||
              !['RESTAURANT_OWNER', 'ADMIN'].includes(user?.role ?? '')
            }
            onClick={calculateForecast}
          >
            Forecast demand (restaurant/admin)
          </button>

          {forecast && (
            <div className="featurehub-utility-26">
              <p className="featurehub-utility-27">
                {forecast.forecastTomorrow} orders
              </p>
              <p className="featurehub-utility-14">
                Prep buffer: {forecast.suggestedPrepBuffer} · baseline{' '}
                {forecast.baselineDailyOrders.toFixed(1)}
              </p>
              <p className="featurehub-utility-28">
                {forecast.model}. {forecast.disclaimer}
              </p>
            </div>
          )}
        </article>

        <article className="featurehub-utility-10">
          <h2 className="featurehub-utility-11">Smart Delivery Batch</h2>
          <p className="featurehub-utility-12">
            Try nearest-first sequencing for a batch. Live traffic/GPS routing
            is a future provider integration.
          </p>
          <button
            className="btn-primary featurehub-utility-16"
            disabled={
              busy ||
              !['DELIVERY_PARTNER', 'ADMIN'].includes(user?.role ?? '')
            }
            onClick={optimizeSampleBatch}
          >
            Optimize sample batch
          </button>
        </article>
      </section>

      <section className="featurehub-utility-10">
        <h2 className="featurehub-utility-11">Food Rescue & Group Orders</h2>
        <p className="featurehub-utility-12">
          Create persistent surplus-food offers, charity donations, office group
          orders or saved restaurant/delivery snapshots.
        </p>

        <div className="featurehub-utility-29">
          <label className="featurehub-utility-14">
            Feature category
            <select
              className="field featurehub-utility-15"
              value={category}
              onChange={(event) => {
                setCategory(event.target.value)
                setRecords([])
              }}
            >
              {availableFeatures.map((feature) => (
                <option key={feature.key} value={feature.key}>
                  {feature.title}
                </option>
              ))}
            </select>
          </label>
          <label className="featurehub-utility-14">
            Title / meal / group name
            <input
              className="field featurehub-utility-15"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. 10 surplus lunch boxes"
            />
          </label>
          <label className="featurehub-utility-14">
            Description / pickup time / details
            <input
              className="field featurehub-utility-15"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add useful details"
            />
          </label>
          <label className="featurehub-utility-14">
            Price / budget (₹)
            <input
              className="field featurehub-utility-15"
              type="number"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0 for donation or free"
            />
          </label>
        </div>

        <div className="featurehub-utility-30">
          <button
            className="btn-primary"
            disabled={busy || !title.trim()}
            onClick={saveRecord}
          >
            {featureTypes.find((feature) => feature.key === category)?.action}
          </button>
          <button
            className="btn-ghost featurehub-utility-31"
            disabled={busy}
            onClick={() => loadRecords()}
          >
            Load saved records
          </button>
        </div>

        {records.length > 0 && (
          <div className="featurehub-utility-29">
            {records.map((record, index) => (
              <div
                key={String(record.id ?? index)}
                className="featurehub-utility-32"
              >
                <p className="featurehub-utility-33">
                  {String(record.title ?? 'Saved QuickChaat item')}
                </p>
                <p className="featurehub-utility-34">
                  {String(record.description ?? '')}
                </p>
                <p className="featurehub-utility-35">
                  ₹{String(record.amount ?? 0)} ·{' '}
                  {String(record.status ?? 'OPEN')} ·{' '}
                  {String(record.createdAt ?? '')}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <p className="featurehub-utility-21">
        Prototype notes: meal recommendations and demand forecasts currently use
        transparent heuristic logic, not a connected LLM or trained ML model.
        Production rollout should add service-level authorization, tenant
        scoping, validation, audited status transitions, payment/charity
        verification and external routing/nutrition integrations.
      </p>
    </div>
  )
}

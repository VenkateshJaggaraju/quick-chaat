import '../../styles/Home.css'
import biryaniImage from '../../assets/biryani-combo.avif'
import barbequeImage from '../../assets/bourbique.jpeg'
import muttonImage from '../../assets/mutton-bone.avif'

const FEATURED_DISHES = [
  { name: 'Biryani Combo', image: biryaniImage, detail: 'Aromatic biryani with all the extras' },
  { name: 'Barbeque', image: barbequeImage, detail: 'Smoky, flame grilled favorites' },
  { name: 'Mutton Bone', image: muttonImage, detail: 'Slow cooked mutton comfort food' },
]

export const Home = () => {
  return (
    <section className="home-utility-1">
      <div className="home-utility-2">
        <p className="home-utility-3">QuickChaat picks</p>
        <h1 className="home-utility-4">Good food, delivered</h1>
      </div>
      <div className="home-utility-5">
        {FEATURED_DISHES.map((dish) => (
          <article key={dish.name} className="home-utility-6">
            <img src={dish.image} alt={dish.name} className="home-utility-7" />
            <div className="home-utility-8">
              <h2 className="home-utility-9">{dish.name}</h2>
              <p className="home-utility-10">{dish.detail}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

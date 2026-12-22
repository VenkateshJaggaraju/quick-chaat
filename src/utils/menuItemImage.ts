import cocaColaImage from '../assets/coca-cola.jpeg'
import fantaImage from '../assets/fanta.webp'
import amburDumBiryaniImage from '../assets/ambur-01.jpg'
import biryaniImage from '../assets/biryani-01.webp'
import chickenKababImage from '../assets/kabab-01.jpg'
import chickenFryImage from '../assets/kabab-02.webp'
import muttonBoneImage from '../assets/mutton-bone.avif'
import pepsiImage from '../assets/pepsi.jpg'
import spriteImage from '../assets/sprite.avif'
import thumbsUpImage from '../assets/thumbsup.jpg'
import type { MenuItem } from '../types'

export const menuItemImage = (item: MenuItem): string | undefined => {
  const name = item.name.toLocaleLowerCase().replace(/[^a-z0-9]/g, '')
  if (name.includes('amburhotdumbiryani')) return amburDumBiryaniImage
  if (name.includes('gunturdumbiryani')) return biryaniImage
  if (name === 'kushka') return biryaniImage
  if (name === 'chickenkabab') return chickenKababImage
  if (name === 'chickenfry') return chickenFryImage
  if (
    name.includes('muttonbouty') ||
    name.includes('muttonbouti') ||
    name.includes('muttonboti')
  ) {
    return muttonBoneImage
  }
  if (item.imageUrl) return item.imageUrl
  if (name.includes('cocacola') || name === 'coke') return cocaColaImage
  if (name.includes('fanta')) return fantaImage
  if (name === 'sprite') return spriteImage
  if (name === 'pepsi') return pepsiImage
  if (name === 'thumsup' || name === 'thumbsup') return thumbsUpImage

  return undefined
}

export const isMuttonBoneItem = (item: MenuItem): boolean => {
  const name = item.name.toLocaleLowerCase().replace(/[^a-z0-9]/g, '')
  return (
    name.includes('muttonbouty') ||
    name.includes('muttonbouti') ||
    name.includes('muttonboti')
  )
}

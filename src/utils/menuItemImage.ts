import cocaColaImage from '../assets/coca-cola.jpeg'
import fantaImage from '../assets/fanta.webp'
import gunturDumBiryaniImage from '../assets/biryani-01.webp'
import muttonBoneImage from '../assets/mutton-bone.avif'
import type { MenuItem } from '../types'

export function menuItemImage(item: MenuItem): string | undefined {
  const name = item.name.toLocaleLowerCase().replace(/[^a-z0-9]/g, '')
  if (name.includes('gunturdumbiryani')) return gunturDumBiryaniImage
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

  return undefined
}

export function isMuttonBoneItem(item: MenuItem): boolean {
  const name = item.name.toLocaleLowerCase().replace(/[^a-z0-9]/g, '')
  return (
    name.includes('muttonbouty') ||
    name.includes('muttonbouti') ||
    name.includes('muttonboti')
  )
}

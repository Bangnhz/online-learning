import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { twMerge } from 'tailwind-merge'
import type { ComponentProps } from 'react'

// shadcn/ui button with LearnHub variants
const variants=cva('lh-btn inline-flex items-center justify-center gap-2 text-sm font-semibold transition-colors', {
  variants:{
    variant:{default:'lh-primary', outline:'lh-outline', ink:'lh-ink', soft:'lh-soft'},
    size:{default:'lh-medium',lg:'lh-large',sm:'lh-small'}
  },defaultVariants:{variant:'default',size:'default'}
})
export function Button({asChild=false,variant,size,className,...props}:ComponentProps<'button'> & VariantProps<typeof variants> & {asChild?:boolean}){
  const Comp=asChild?Slot:'button'
  return <Comp className={twMerge(variants({variant,size}),className)} {...props}/>
}

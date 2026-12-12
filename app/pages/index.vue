<script setup lang="ts">
import { wikiNav } from '~/wiki/nav'
import { SERVER_IP, SOCIALS, SITE_URL } from '~/utils/site'

const { copy, copied } = useWikiUi()
// Ритм сетки как в каталоге магазина: крупная, широкая, две маленькие и наоборот
const sizes = ['large', 'wide', 'small', 'small', 'wide', 'large', 'small', 'small'] as const
const spans = { large: 'lg:col-span-6 lg:row-span-2', wide: 'sm:col-span-2 lg:col-span-6', small: 'lg:col-span-3' }

usePageSeo({
  title: 'Вики BitBox — гайд по Minecraft BoxPvP серверу',
  description: 'База знаний Minecraft-сервера BitBox: первые шаги, кирки и шахты, сеты, ивенты, кланы, экономика, команды и донат. IP: mc.bitbox.wtf.',
  path: '/',
  og: 'home',
  graph: [{
    '@type': 'ItemList',
    name: 'Разделы вики BitBox',
    itemListElement: wikiNav.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.title, url: `${SITE_URL}/${s.id}` }))
  }]
})
</script>

<template>
  <div class="relative">
    <!-- Красный осколок продолжается из первого экрана под разделы с тем же наклоном -->
    <div class="pointer-events-none absolute inset-x-0 top-0 -z-20 overflow-hidden" aria-hidden="true">
      <div class="h-[900px] bg-shard max-md:h-[1010px] max-md:[clip-path:polygon(0_60%,100%_49%,100%_100%,0_100%)] md:[clip-path:polygon(63%_0,100%_0,100%_100%,44%_100%)]" />
      <div class="-mt-1 h-[1080px] bg-shard [clip-path:polygon(44%_0,100%_0,100%_32%,21.2%_100%)] [mask-image:linear-gradient(#000,rgb(0_0_0/.3)_60%,transparent)] max-md:h-[500px] max-md:[clip-path:none]" />
    </div>
    <div class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] overflow-hidden [clip-path:polygon(0_0,63%_0,44%_100%,0_100%)] max-md:h-[1010px] max-md:[clip-path:polygon(0_0,100%_0,100%_49%,0_60%)]" aria-hidden="true">
      <div v-for="row in 13" :key="row" class="outline-type" :style="{ marginLeft: `${[-.12, -2.15, -1.08, -3.05][row % 4]}em` }">
        <div class="marquee" :class="{ '[animation-direction:reverse]': row % 2 }"><span v-for="word in 8" :key="word">bitbox.wtf</span></div>
      </div>
    </div>

    <section class="relative grid md:h-[900px] md:grid-cols-[52%_48%]">
      <div class="relative flex flex-col justify-center px-5 pt-32 pb-6 md:pt-20 md:pr-[6vw] md:pl-[max(32px,calc((100vw-1500px)/2))]">
        <div class="absolute inset-[14%_0] -z-10 bg-[radial-gradient(ellipse_at_40%_50%,rgb(12_12_16/.96)_35%,transparent_72%)] max-md:inset-0" aria-hidden="true" />
        <h1 class="font-display text-[clamp(50px,6.6vw,104px)] leading-[1.02] font-bold tracking-[-.035em]">Вики BitBox<span class="block text-brand">Гайд по BoxPvP</span></h1>
        <p class="mt-6 max-w-[480px] text-[17px] leading-relaxed text-soft">С чего начать, как добывать и зарабатывать, какие бывают сеты, ивенты и кланы. Короткие страницы со скриншотами из игры.</p>
        <div class="mt-8 grid max-w-[480px] gap-3 sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-2">
          <UiButton to="/start/first-steps" primary>Я новичок <WikiIcon name="arrow" :size="16" /></UiButton>
          <UiButton :aria-label="`Скопировать IP ${SERVER_IP}`" @click="copy(SERVER_IP)">{{ SERVER_IP }} <WikiIcon :name="copied === SERVER_IP ? 'check' : 'copy'" :size="16" /></UiButton>
        </div>
      </div>
      <div class="relative grid place-items-end justify-center max-md:h-[470px]">
        <p class="absolute right-[1%] bottom-[2%] rotate-180 font-[Arial] text-[132px] leading-[.8] font-black tracking-[-.07em] whitespace-nowrap text-white select-none [writing-mode:vertical-rl] max-lg:text-[104px] max-md:right-[6%] max-md:text-[76px]" aria-hidden="true">BITBOX.WTF</p>
        <img src="/assets/lovamerochka.webp" alt="Ловамерочка, маскот BitBox, сидит на блоке редстоуновой руды" width="900" height="1200" fetchpriority="high" class="relative h-[450px] w-full object-contain object-bottom drop-shadow-[0_14px_18px_#36070d66] md:h-[740px] md:max-w-[580px]">
      </div>
    </section>

    <section id="sections" class="shell relative pt-16 pb-20 md:pt-24">
      <h2 class="mb-8 font-display text-[clamp(38px,5vw,68px)] leading-[1.08] font-bold tracking-[-.035em]"><span class="block text-brand max-md:text-text">Выберите раздел.</span>Или сразу страницу.</h2>
      <div class="grid gap-3 sm:grid-cols-2 lg:auto-rows-[229px] lg:grid-cols-12">
        <SectionCard v-for="(section, i) in wikiNav" :key="section.id" :section="section" :size="sizes[i]!" :class="spans[sizes[i]!]" />
      </div>

      <div class="mt-3 grid gap-x-8 gap-y-9 rounded-panel bg-surface p-6 shadow-[inset_0_0_0_1px_rgb(255_255_255/.05)] sm:grid-cols-2 md:p-9 lg:grid-cols-4">
        <section v-for="section in wikiNav" :key="section.id">
          <h3 class="font-display text-[21px] font-bold"><NuxtLink :to="`/${section.id}`" class="transition-colors hover:text-brand">{{ section.title }}</NuxtLink></h3>
          <ul class="mt-2">
            <li v-for="p in section.pages" :key="p.slug"><NuxtLink :to="`/${section.id}/${p.slug}`" class="inline-block py-1 text-[14.5px] text-muted transition-colors hover:text-text">{{ p.title }}</NuxtLink></li>
          </ul>
        </section>
      </div>
    </section>

    <section class="shell relative pb-12" aria-labelledby="social-title">
      <h2 id="social-title" class="mb-6 font-display text-[clamp(30px,3vw,42px)] leading-none font-bold tracking-tight after:mt-3.5 after:block after:h-1 after:w-[92px] after:rounded-full after:bg-brand">Не нашли ответ? Спросите у нас</h2>
      <div class="grid gap-4 md:grid-cols-2">
        <a v-for="s in SOCIALS" :key="s.id" :href="s.url" target="_blank" rel="noopener" class="relative flex min-h-[148px] items-center gap-5 overflow-hidden rounded-panel p-7 text-white transition-[translate,filter] hover:-translate-y-1 hover:brightness-105" :class="s.id === 'telegram' ? 'bg-[#12789f]' : 'bg-[#5059d1]'">
          <span class="absolute right-16 -bottom-5 -rotate-12 font-display text-[66px] leading-none font-bold tracking-tight text-black/10 select-none" aria-hidden="true">{{ s.short }}</span>
          <span class="relative grid size-[62px] flex-none place-items-center rounded-2xl bg-white" :class="s.id === 'telegram' ? 'text-[#26a5e4]' : 'text-[#5865f2]'"><svg viewBox="0 0 24 24" class="size-[31px] fill-current" aria-hidden="true"><path :d="s.icon" /></svg></span>
          <span class="relative text-[17px] leading-tight font-semibold">{{ s.prefix }}<strong class="block text-[25px] font-extrabold tracking-tight">{{ s.label }}</strong></span>
          <WikiIcon name="external" :size="26" class="relative ml-auto" />
        </a>
      </div>
    </section>
  </div>
</template>

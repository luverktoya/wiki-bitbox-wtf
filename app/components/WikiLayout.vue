<template>
  <div class="shell relative grid gap-12 pt-28 pb-16 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_220px] xl:gap-14">
    <PageBackdrop class="right-[calc(50%-50vw)] left-[calc(50%-50vw)]" />
    <aside class="sticky top-24 -ml-3 h-[calc(100svh-96px)] self-start overflow-y-auto pt-4 pb-10 [scrollbar-width:thin] max-lg:hidden"><SideNav /></aside>
    <div class="min-w-0 max-w-[780px] pt-4"><slot /></div>
    <aside class="sticky top-24 max-h-[calc(100svh-96px)] self-start overflow-y-auto pt-5 pb-8 [scrollbar-width:none] max-xl:hidden"><slot name="toc" /></aside>
  </div>
</template>

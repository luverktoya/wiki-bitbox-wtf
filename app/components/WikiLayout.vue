<template>
  <div class="shell relative grid gap-12 pt-6 pb-16 lg:pt-8 lg:grid-cols-[250px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_220px] xl:gap-14">
    <PageBackdrop class="right-[calc(50%-50vw)] left-[calc(50%-50vw)]" />
    <aside class="sticky top-0 -mt-8 -ml-3 h-svh self-start overflow-y-auto pt-8 pb-10 [scrollbar-width:thin] max-lg:hidden"><SideNav /></aside>
    <div class="min-w-0 max-w-[780px] pt-4"><slot /></div>
    <aside class="sticky top-0 -mt-8 max-h-svh self-start overflow-y-auto pt-12 pb-8 [scrollbar-width:none] max-xl:hidden"><slot name="toc" /></aside>
  </div>
</template>

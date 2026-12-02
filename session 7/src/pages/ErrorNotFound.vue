<template>
  <div class="fullscreen bg-blue text-white text-center q-pa-md flex flex-center">
    <div>
      <div class="text-h2">404</div>

      <div class="text-h5" style="opacity: 0.7">Такой страницы нет</div>

      <div class="text-body2 q-mt-md" style="opacity: 0.8">
        Маршрут не совпал ни с одной страницей приложения.
      </div>

      <div class="q-mt-xl row justify-center q-gutter-sm">
        <q-btn
          class="to-home"
          color="white"
          text-color="blue"
          unelevated
          to="/"
          label="На главную"
          no-caps
        />
        <q-btn
          outline
          color="white"
          to="/students"
          label="К студентам"
          no-caps
        />
      </div>
    </div>
  </div>
</template>

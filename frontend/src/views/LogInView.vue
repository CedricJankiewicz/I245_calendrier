<script setup>

</script>

<template>
  <!--
    aide de l'ia pour la mise en forme (style)
  -->
  <form class="card shadow-sm p-5 col-12 col-md-8 col-xl-4 w-m mx-auto mt-5 border-2 rounded-3 shadow-lg">

    <div class="form-group mb-5">
      <label for="UsernameInput" class="form-label">Email</label>
      <input
          type="email"
          class="form-control form-control-lg"
          id="UsernameInput"
          placeholder="Enter your email"
      />
    </div>

    <div class="form-group mb-5">
      <label for="PasswordInput" class="form-label">Password</label>
      <input
          type="password"
          class="form-control form-control-lg"
          id="PasswordInput"
          placeholder="Enter your password"
      />
    </div>

    <button type="submit" class="btn btn-primary btn-lg w-100 mt-3">
      Log In
    </button>
  </form>
</template>

<style scoped>

</style>
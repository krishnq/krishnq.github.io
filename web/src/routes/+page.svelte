<script lang="ts">
  import BootSequence from '$lib/components/BootSequence.svelte';
  import NavBar from '$lib/components/NavBar.svelte';
  import HeroCard from '$lib/components/HeroCard.svelte';
  import SkillTree from '$lib/components/SkillTree.svelte';
  import ExperienceLog from '$lib/components/ExperienceLog.svelte';
  import ProjectPods from '$lib/components/ProjectPods.svelte';
  import ReadmeSection from '$lib/components/ReadmeSection.svelte';
  import ContactTicket from '$lib/components/ContactTicket.svelte';
  import Footer from '$lib/components/Footer.svelte';
</script>

<svelte:head>
  <title>Sai Krishna Kodali — KQ OS</title>
  <meta name="description" content="Sai Krishna Kodali — Software Engineer at Amazon, Berlin. IIT Kharagpur CS grad with 7+ years in distributed systems and cloud infrastructure." />
</svelte:head>

<BootSequence />
<NavBar />

<main>
  <HeroCard />
  <SkillTree />
  <ExperienceLog />
  <ProjectPods />
  <ReadmeSection />
  <ContactTicket />
</main>

<Footer />

<style>
  main {
    padding-top: 4rem; /* account for fixed navbar */
  }
</style>

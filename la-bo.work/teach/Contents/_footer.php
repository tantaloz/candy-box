    <footer class="siteFooter">
        <p><a href="https://la-bo.work/teach/">Candy box for Active Learning Tools</a> by <a href="https://researchmap.jp/M_kamada">Collaborative work for School Organization</a> is licensed under <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/?ref=chooser-v1" target="_blank" rel="license noopener noreferrer">CC BY-NC-SA 4.0<?php foreach (['cc', 'by', 'nc', 'sa'] as $mark) : ?><img src="<?= asset("assets/icons/$mark.svg") ?>" alt=""><?php endforeach; ?></a></p>
        <p>&copy; 2023 Collaborative work for School Organization. Powered by "大阪教育大学".</p>
    </footer>
    <?php foreach ($scripts ?? [] as $script) : ?>
        <script src="<?= asset($script) ?>" defer></script>
    <?php endforeach; ?>
</body>

</html>

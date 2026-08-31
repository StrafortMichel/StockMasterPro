<?php

session_start();

// Connexion à la base de données
$host = "localhost";
$dbname = "stockmaster_pro";
$user = "root";
$password = "";

try {

    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8",
        $user,
        $password
    );

    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);


    // Récupération des données du formulaire
    $username = $_POST['username'];
    $mot_de_pass = $_POST['password'];


    // Recherche de l'utilisateur
    $sql = "SELECT * FROM utilisateurs WHERE username = ?";

    $stmt = $pdo->prepare($sql);
    $stmt->execute([$username]);

    $utilisateur = $stmt->fetch(PDO::FETCH_ASSOC);


    if ($utilisateur) {

        // Vérification du mot de passe
        if ($mot_de_pass == $utilisateur['mot_de_pass']) {


            // Création de la session
            $_SESSION['id_utilisateur'] = $utilisateur['id_utilisateur'];
            $_SESSION['username'] = $utilisateur['username'];
            $_SESSION['role'] = $utilisateur['role'];


            // Redirection vers dashboard
            header("Location: ../dashboard.html");
            exit();


        } else {

            echo "Mot de passe incorrect";

        }


    } else {

        echo "Utilisateur introuvable";

    }


} catch(PDOException $e) {

    echo "Erreur connexion base de données : " . $e->getMessage();

}

?>
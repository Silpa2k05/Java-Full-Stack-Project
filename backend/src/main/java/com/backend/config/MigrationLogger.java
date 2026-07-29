package com.backend.config;

import org.flywaydb.core.Flyway;
import org.flywaydb.core.api.MigrationInfo;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "spring.flyway.enabled", havingValue = "true")
public class MigrationLogger implements CommandLineRunner {

    private final Flyway flyway;

    @Autowired
    public MigrationLogger(ObjectProvider<Flyway> flywayProvider) {
        this.flyway = flywayProvider.getIfAvailable();
    }

    @Override
    public void run(String... args) {
        if (flyway == null) return;

        System.out.println();
        System.out.println("========================================");
        System.out.println("         DATABASE MIGRATIONS");
        System.out.println("========================================");

        MigrationInfo current = flyway.info().current();

        if (current == null) {
            System.out.println("Current Version : Empty Database");
        } else {
            System.out.println("Current Version : V" + current.getVersion());
            System.out.println("Description     : " + current.getDescription());
        }

        System.out.println("----------------------------------------");

        MigrationInfo[] pending = flyway.info().pending();

        if (pending.length == 0) {
            System.out.println("Status : Database is up to date.");
        } else {
            System.out.println("Pending Migrations :");
            for (MigrationInfo migration : pending) {
                System.out.println(" -> V" + migration.getVersion() + " : " + migration.getDescription());
            }
        }

        System.out.println("========================================");
        System.out.println();
    }
}
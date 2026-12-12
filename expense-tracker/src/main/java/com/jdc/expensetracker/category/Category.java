package com.jdc.expensetracker.category;

import com.jdc.expensetracker.budget.Budget;
import com.jdc.expensetracker.transaction.Transaction;
import com.jdc.expensetracker.security.user.entity.User;
import jakarta.persistence.*;
import lombok.*;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name="categories")
public class Category {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;
    @Column(nullable = false)
    private String name;
    @Column(nullable = false)
    private String type;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name ="user_id",nullable = false)
    private User user;

    @OneToMany(mappedBy = "category",cascade = CascadeType.ALL)
    private List<Transaction> transactions = new ArrayList<>();

    @OneToMany(mappedBy = "category", cascade = CascadeType.ALL,orphanRemoval = true)
    private List<Budget> budgets = new ArrayList<>();

    public void addTransaction(Transaction transaction){
        transactions.add(transaction);
        transaction.setCategory(this);
    }

    public void addBudget(Budget budget){
        budgets.add(budget);
        budget.setCategory(this);
    }

}
